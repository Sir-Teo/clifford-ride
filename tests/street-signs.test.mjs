import {fuxiangName} from '../aqu-ride.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {roadIndex,seg} from '../navigation.js';
import {bladeAxis,bladeGeometry,pinyin,signSites,streetSigns} from '../street-signs.js';

test('blades track either travel direction with east or south on the front right',()=>{
  for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1],[.8,.6],[-.6,-.8]]){
    const {angle,eastWest}=bladeAxis(x,z);
    const dx=Math.cos(angle),dz=-Math.sin(angle);
    assert(Math.abs(dx*z-dz*x)<1e-8,'blade parallel to street');
    assert((eastWest?dx:dz)>.7);
    assert.equal(eastWest,Math.abs(x)>Math.abs(z));
  }
});

test('front and back sample distinct rows of upright lettering',()=>{
  const {normal,uv,position}=bladeGeometry().attributes;
  for(let i=0;i<uv.count;i++){
    const face=normal.getZ(i);
    if(!face)continue;
    assert.equal(uv.getY(i),(position.getY(i)>0?.5:0)+(face>0?.5:0));
    assert.equal(uv.getX(i),position.getX(i)*face>0?1:0);
  }
});

test('street labels use full pinyin, numbered rows and a safe map-only fallback',()=>{
  assert.equal(pinyin('湖景路'),'HUJING LU');
  assert.equal(pinyin('祈福大道'),'QIFU DADAO');
  assert.equal(pinyin('学院路'),'XUEYUAN LU');
  assert.equal(pinyin('鸿福路'),'HONGFU LU');
  assert.equal(pinyin('绿怡花园十九街'),'LÜYIHUAYUAN 19 JIE');
  assert.equal(pinyin('翠湖二十六路'),'CUIHU 26 LU');
  assert.equal(pinyin('福祥八街'),'FUXIANG 8 JIE');
  assert.equal(pinyin('福临十一街'),'FULIN 11 JIE');
  assert.equal(pinyin('福华十街'),'FUHUA 10 JIE');
  assert.equal(pinyin('Y872（旧市广路）'),'');
  assert.equal(pinyin('未知路'),'');
});

test('posts include both ends of 湖景路 and stay off the carriageway',()=>{
  W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
  W.prepRoads();
  const {roadH}=roadIndex(W.roads);
  const sites=signSites(W.roads,roadH);
  assert.equal(sites.length,441);
  assert.equal(sites.filter(s=>s.name==='湖景路').length,2);
  const names=new Set(signSites(W.roads,roadH,fuxiangName).map(s=>s.name));
  for(const n of ['福祥八街','福祥十街','福华十一街'])assert.ok(names.has(n),n);
  console.log('Plates with pinyin',sites.filter(s=>pinyin(s.name)).length);
  for(const {x,z,name} of sites){
    assert(W.roads.some(r=>r.n===name));
    for(const [a,b,q] of roadH.get(x,z))if(q.c<8)assert(seg(x,z,a,b)[0]>=q.w/2+.5);
  }
});

test('compact rides release out-of-range sign canvases and rebuild them on return',t=>{
  W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
  W.prepRoads();
  const {roadH}=roadIndex(W.roads);
  const [{x,z}]=signSites(W.roads,roadH);
  const noop=()=>{};
  const ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(v,k)=>v[k]??noop});
  const saved=globalThis.document;
  t.after(()=>{if(saved===undefined)delete globalThis.document;else globalThis.document=saved});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  let signs;
  const refresh=streetSigns({add(group){signs=group}},W.roads,roadH,undefined,true);
  refresh(x,z);
  const {material}=signs.children[0];
  let released=0;
  material.map.addEventListener('dispose',()=>released++);
  refresh(x+25,z);
  assert.equal(released,0);
  refresh(x+10000,z);
  assert.equal(released,1);
  assert.equal(material.map.image.width,1);
  refresh(x,z);
  assert.notEqual(signs.children[0].material,material);
  assert.equal(signs.children[0].material.map.image.width,336);
});
