import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Scene,PerspectiveCamera,Vector3,Matrix4,MeshStandardMaterial,Texture} from '../lib/three.module.min.js';
import {makePost} from '../post.js';
import {lensPosition} from '../street-lighting.js';
import {bakeStrip,throughCrowns,strip,lampHalos,lacyShadow,lowSun} from '../street-dusk.js';

const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
const lamps=items.filter(t=>t.k===3).map(lensPosition),trees=items.filter(t=>t.k===0);
const flat=()=>0;

test('each lamp on 学院路 has its own pool with a darker stretch before the next',()=>{
  const {data:light,width,rows}=bakeStrip(lamps,trees,flat);
  assert.equal(light.length,width*rows);
  assert.ok(light.length<150000,'one small channel');
  const at=(x,z)=>light[Math.floor((z-strip.z)*2)*width+Math.floor((x-strip.x)*2)];
  const street=lamps.filter(p=>p.x>233&&p.x<246&&p.z>-580&&p.z<360).sort((a,b)=>a.z-b.z);
  assert.ok(street.length>24);
  let bright=0;
  for(const p of street)if(at(p.x,p.z)>130)bright++;
  // A few lenses stand inside a crown and lose part of their pool.
  assert.ok(bright>=street.length*.8,`${bright} of ${street.length}`);
  for(let i=1;i<street.length;i++){
    const a=street[i-1],b=street[i];
    if(b.z-a.z>36)continue;
    assert.ok(at(a.x,b.z)<90);
  }
});

test('a crown takes light only from the ground behind it',()=>{
  const lens={x:0,z:0,y:6.45,ground:0},crown=[{x:4,z:0,y:0,s:1}];
  assert.equal(throughCrowns(lens,-5,0,crown),1);
  assert.equal(throughCrowns(lens,0,6,crown),1);
  const shade=[];
  for(let z=-1;z<=1;z+=.25)shade.push(throughCrowns(lens,8,z,crown));
  assert.ok(Math.max(...shade)<.95&&Math.min(...shade)>0);
  assert.ok(Math.max(...shade)-Math.min(...shade)>.05,'leaf gaps break up the edge');
});

test('lamp glow is a single draw that never touches the wet-road mask',()=>{
  const scene=new Scene(),halos=lampHalos(scene,lamps,flat),{mesh}=halos;
  assert.equal(scene.children.length,1);
  assert.equal(mesh.geometry.instanceCount,lamps.length);
  assert.equal(mesh.visible,false);
  halos.setLevel(1);
  assert.equal(mesh.visible,true);
  halos.setLevel(0);
  assert.equal(mesh.visible,false);
  const m=mesh.material;
  assert.equal(m.depthWrite,false);
  assert.match(m.fragmentShader,/edge\*edge[^;]*,0\.\)/);
  assert.notEqual(m.blendDstAlpha,null);
});

test('leaf shadows keep the card cutout and share one low-sun value',()=>{
  const leaf=new MeshStandardMaterial({map:new Texture(),alphaTest:.4}),m=lacyShadow(leaf);
  assert.equal(m.map,leaf.map);
  assert.equal(m.alphaTest,.4);
  const shader={uniforms:{},fragmentShader:'#include <alphatest_fragment>'};
  m.onBeforeCompile(shader);
  assert.equal(shader.uniforms.lowSun,lowSun);
  assert.equal(lowSun.value,0,'no holes until sunset');
});

for(const compact of [false,true])test('sunlit air adds one pass outdoors and none inside, compact='+compact,()=>{
  const camera=new PerspectiveCamera(65,1.5,.1,900),scene=new Scene();
  let draws=0,weight;
  const renderer={
    info:{autoReset:true,reset(){draws=0}},setRenderTarget(){},
    getDrawingBufferSize:s=>s.set(780,520),
    render(s){
      draws++;
      const u=s===scene?null:s.children[0].material.uniforms;
      if(u?.duskAir)weight=u.duskAir.value;
    }
  };
  const post=makePost(renderer,camera,false,{compact});
  post.size();
  const sun=new Vector3(0,.15,1).normalize();
  post.render(scene,sun);
  const base=draws;
  post.out.duskAir.value=1;
  post.render(scene,sun);
  assert.equal(draws,base,'wait for the first shadow map');
  assert.equal(weight,0);
  post.sun={shadow:{map:{texture:new Texture()},matrix:new Matrix4()}};
  post.render(scene,sun);
  assert.equal(draws,base+1);
  assert.equal(weight,1);
  post.render(scene,sun,true);
  assert.equal(weight,0);
  assert.equal(post.out.duskAir.value,1,'restored for the next street frame');
});
