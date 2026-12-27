import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {lakeReflection} from '../lake-reflection.js';

function shader(material){
  const s={...T.ShaderLib.standard,uniforms:{}};
  material.onBeforeCompile(s);
  return s;
}

test('only reflected environment radiance is filtered, with the same animated normals',()=>{
  const source=new T.MeshStandardMaterial({normalMap:new T.Texture(),roughness:.08,metalness:.2});
  const lake=lakeReflection(source,[],()=>0,0);
  assert.equal(lake.normalMap,source.normalMap);
  assert.equal(lake.roughness,source.roughness);
  assert.notEqual(lake.customProgramCacheKey(),source.customProgramCacheKey());
  assert.equal(shader(source).fragmentShader,T.ShaderLib.standard.fragmentShader);
  const {vertexShader,fragmentShader,uniforms}=shader(lake);
  assert.match(vertexShader,/lakePoint=position.xz/);
  assert.match(fragmentShader,/#include <lights_fragment_maps>[\s\S]*reflect\(-geometryViewDir,geometryNormal\)[\s\S]*radiance\*=[\s\S]*#include <lights_fragment_end>/);
  let released=false;
  uniforms.lakeCanopy.value.addEventListener('dispose',()=>{released=true;});
  lake.dispose();
  assert.ok(released);
});

test('the two-metre height field uses the highest tree above water, excluding other props',()=>{
  const items=[[4010,4550,0,100],[4010,4550,1,70],[4510,4550,3,100]];
  const lake=lakeReflection(new T.MeshStandardMaterial(),items,()=>21,18.31);
  const field=shader(lake).uniforms.lakeCanopy.value;
  assert.equal(field.format,T.RedFormat);
  assert.ok(field.generateMipmaps);
  const {data:p,width:w}=field.image;
  assert.equal(p[108+51*w],100);
  assert.ok(p[109+51*w]<100&&p[109+51*w]>0);
  assert.equal(p[133+51*w],0);
});

test('the 祈福湖 field covers the actual island and leaves open water clear',()=>{
  W.setData(data);
  const [lv,ring,holes]=data.water.find(w=>w[3]==='祈福湖');
  const lake=lakeReflection(new T.MeshStandardMaterial(),data.items,W.ground,lv/100);
  const {lakeCanopy,lakeGrid}=shader(lake).uniforms;
  const {data:p,width:w}=lakeCanopy.value.image;
  const {x:left,y:north,z:width}=lakeGrid.value;
  const at=(x,z)=>p[Math.floor((x-left)*w/width)+Math.floor((z-north)*w/width)*w];
  assert.equal(holes.length,1);
  for(const [x,z] of W.pts(ring))assert.ok(x>=left&&x<left+width&&z>=north&&z<north+width);
  assert.equal(at(350,460),0);
  assert.ok(at(415,500)>50);
});

test('night reflections follow the lake lighting without illuminating unrelated water',()=>{
  const source=new T.MeshStandardMaterial();
  const night=[];
  const lake=lakeReflection(source,[],()=>0,0,[],night);
  assert.equal(night.length,1);
  assert.equal(night[0][0],lake);
  assert.equal(night[0][1],1);
  assert.equal(lake.emissiveIntensity,0);
  assert.equal(source.emissive.getHex(),0);
  const code=shader(lake).fragmentShader;
  assert.match(code,/totalEmissiveRadiance=vec3\(0\.\)/);
  assert.match(code,/radiance\+=grazing/);
  assert.match(code,/depth<nearest/);
  lake.dispose();
});

test('the canopy uses the final tree list and both sail heights at the first draw',()=>{
  const trees=[];
  const lake=lakeReflection(new T.MeshStandardMaterial(),trees,()=>21,18);
  trees.push({x:401,z:455,s:1,stretch:1.5,k:0},{x:405,z:455,s:2,k:2});
  const {lakeCanopy,lakeSails}=shader(lake).uniforms;
  const {data,width}=lakeCanopy.value.image;
  assert.equal(data[108+51*width],Math.round((3+9.8*1.5)*8));
  assert.equal(lakeSails.value.length,2);
  assert.ok(lakeSails.value[0].z>lakeSails.value[1].z);
  assert.equal(lakeCanopy.value,shader(lake).uniforms.lakeCanopy.value);
  lake.dispose();
});
