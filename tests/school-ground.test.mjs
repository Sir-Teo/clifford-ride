import test from 'node:test';
import assert from 'node:assert/strict';
import {MeshStandardMaterial,PlaneGeometry,Mesh,Texture,ShaderLib} from '../lib/three.module.min.js';
import {groundFinish} from '../school-ground.js';
import {busPaint,GLASS,METAL,RUBBER} from '../school-bus-finish.js';
import {lawnEdging} from '../international-plaza.js';
import {approachWidth} from '../academy-site.js';
import {vineClump} from '../xueyuan-planting.js';

const compile=m=>{
  const s={uniforms:{},vertexShader:ShaderLib.standard.vertexShader,fragmentShader:ShaderLib.standard.fragmentShader};
  m.onBeforeCompile(s,{});
  return s;
};
const balanced=t=>[...t].reduce((n,c)=>n+(c==='{')-(c==='}'),0)===0;

test('each finish has its own program and keeps the patch already on the ground',()=>{
  const keys=new Set();
  for(const kind of ['asphalt','turf','acrylic'])for(const sharp of [false,true]){
    const m=new MeshStandardMaterial({map:new Texture()});
    let called=0;
    m.onBeforeCompile=()=>called++;
    m.customProgramCacheKey=()=>'earlier';
    const mesh=new Mesh(new PlaneGeometry(1,1),m);
    assert.equal(groundFinish(mesh,kind,{sharp}),mesh);
    const s=compile(m);
    assert.equal(called,1);
    assert.ok(m.customProgramCacheKey().startsWith('earlier/'));
    keys.add(m.customProgramCacheKey());
    assert.ok(s.vertexShader.includes('groundPoint=position.xz'));
    // The sheet is still sampled first, and only once.
    assert.equal(s.fragmentShader.split('#include <map_fragment>').length,2);
    assert.ok(balanced(s.fragmentShader)&&balanced(s.vertexShader));
    // No extra texture or uniform comes with a finish.
    assert.deepEqual(s.uniforms,{});
  }
  assert.equal(keys.size,6);
  assert.equal(groundFinish(undefined,'turf'),undefined);
});

test('bus glass, metal and rubber are told apart without another material',()=>{
  const tags=[GLASS,METAL,RUBBER,1];
  for(let i=1;i<4;i++)assert.ok(tags[i]-tags[i-1]>.2);
  const m=busPaint(),s=compile(m);
  assert.equal(m.transparent,false);
  assert.ok(balanced(s.fragmentShader));
  assert.ok(s.fragmentShader.includes('busInside(busPoint'));
  assert.equal(s.fragmentShader.includes('uniform sampler2D bus'),false);
});

test('the lawn edging follows the curve and stays flat enough to step over',()=>{
  const quads=[];
  lawnEdging({lin:()=>[1,1,1],ground:()=>0,buf:()=>({quad:(...q)=>quads.push(q)})});
  assert.ok(quads.length*2<=400);
  for(const [a,b,c,d,n] of quads){
    for(const [x,y,z] of [a,b,c,d]){
      assert.ok(y<=.0721&&y>=-.121);
      const off=Math.abs(x-306.75)-approachWidth(Math.max(-308.9,z));
      assert.ok(Math.abs(off)<.7,String([x,z,off]));
    }
    // Every face points the way its normal says.
    const u=b.map((v,i)=>v-a[i]),v=d.map((v,i)=>v-a[i]);
    const face=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    assert.ok(face.reduce((t,f,i)=>t+f*n[i],0)>0);
  }
});

test('a vine clump stays round its beam and costs less in compact mode',()=>{
  const count=compact=>{
    let n=0,seed=1;
    const W={compact,mats:{vergeSprays:{}},buf:()=>({quad(a,b,c,d){
      n++;
      for(const [x,y,z] of [a,b,c,d])assert.ok(Math.hypot(x,z)<1.6&&y>-.7&&y<1.5);
    }})};
    assert.ok(vineClump(W,0,0,0,.9,.75,.8,()=>(seed=seed*16807%2147483647)/2147483647));
    return n;
  };
  assert.ok(count(true)<count(false)&&count(false)<50);
  assert.equal(vineClump({mats:{}},0,0,0,1,1,1,Math.random),false);
});
