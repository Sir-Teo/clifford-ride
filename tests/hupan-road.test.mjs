import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {parkingHeights} from '../parking-pose.js';
import {hupanRoad,onHupanPaving} from '../hupan-road.js';

W.setData(data);
W.prepRoads();
W.makeRoads();
const road=W.roads.find(r=>r.n==='豪景西路');
const source=W.buf('lane',...road.p[0]);
const before=source.I.slice(0,source.ni);
const lane=new T.MeshStandardMaterial(),mats={lane};
const batch=new W.Buf();
const buf=(m,x,z)=>{
  assert.deepEqual([x,z],road.p[0]);
  assert.ok(m==='lane'||m==='hupanRoad');
  return m==='lane'?source:batch;
};
hupanRoad({buf,mats,rng:W.rng,roads:W.roads});

test('the inlay follows every triangle of the 507 m straight and leaves both junctions clear',()=>{
  const coords=new Map();
  for(let i=0;i<source.nv;i++)coords.set([source.P[i*3],source.P[i*3+2]].join(),i);
  const original=new Set();
  for(let i=0;i<before.length;i+=3)original.add(before.subarray(i,i+3).join());
  const [X,Z,tx,tz]=W.at(road,0),ids=[];
  const near=(x,y)=>assert.ok(Math.abs(x-y)<.0001,[x,y]);
  assert.equal(batch.nv,680);
  assert.equal(batch.ni,1014*3);
  let low=Infinity,high=-Infinity;
  for(let i=0;i<batch.nv;i++){
    const [x,y,z]=batch.P.subarray(3*i,3*i+3);
    const d=(x-X)*tx+(z-Z)*tz,u=(z-Z)*tx-(x-X)*tz;
    assert.ok(d>8.99&&d<516.01&&Math.abs(u)<2.7501);
    near(batch.U[2*i],.5+u/road.w);
    near(batch.U[2*i+1],(d-9)*92/507);
    ids.push(coords.get([x,z].join()));
    assert.equal(y,source.P[3*ids.at(-1)+1]);
    low=Math.min(low,y);high=Math.max(high,y);
  }
  assert.ok(high-low>5);
  for(let i=0;i<batch.ni;i+=3){
    const tri=Array.from(batch.I.subarray(i,i+3),j=>ids[j]);
    assert.ok(original.delete(tri.join()));
  }
  assert.equal(batch.ni+source.ni,before.length);
  const remaining=[];
  for(let i=0;i<source.ni;i+=3)remaining.push(source.I.subarray(i,i+3).join());
  assert.deepEqual(remaining,[...original]);
});

test('worn paving keeps two distinct brick courses, a continuous seam and grey corners',()=>{
  const material=mats.hupanRoad,map=material.map;
  assert.equal(material.onBeforeCompile,lane.onBeforeCompile);
  assert.ok(material.polygonOffset&&material.polygonOffsetFactor<0);
  assert.equal(map.wrapT,T.RepeatWrapping);
  assert.equal(map.colorSpace,T.SRGBColorSpace);
  assert.ok(map.generateMipmaps);
  const {data,width,height}=map.image;
  const rgb=(x,y)=>data.subarray((y*width+x)*4,(y*width+x)*4+3);
  const courses=Array.from({length:9},()=>({red:0,green:0,blue:0,n:0}));
  let seam=0,edge=0;
  for(let y=0;y<height;y++){
    seam+=rgb(width/2,y)[0];edge+=rgb(width/2+5,y)[0];
    for(let x=0;x<width;x++){
      const r=Math.hypot(x+.5-width/2,y+.5-height/2);
      const c=courses[Math.min(8,Math.floor(r/31))];
      const [red,green,blue]=rgb(x,y);
      c.red+=red;c.green+=green;c.blue+=blue;c.n++;
    }
  }
  assert.ok(seam<edge*.72);
  for(const [i,c] of courses.entries()){
    if(i===1||i===5)assert.ok((c.red-c.green)/c.n>47);
    else if(i===8)assert.ok(Math.abs(c.red-c.blue)/c.n<12);
    else assert.ok((c.green-c.blue)/c.n>26);
  }
});

test('a district without this lane adds no mesh or material',()=>{
  const mats={};
  hupanRoad({roads:W.roads.filter(r=>r!==road),mats});
  assert.deepEqual(mats,{});
});

test('paint wear samples stone across repeats without importing rain twice',()=>{
  const stone=new T.Texture(),lane=new T.MeshStandardMaterial({map:stone});
  const mats={lane};
  let prepared=0;
  lane.onBeforeCompile=()=>prepared++;
  const fresh={...source,I:before.slice(),ni:before.length},surface=new W.Buf();
  hupanRoad({buf:m=>m==='lane'?fresh:surface,mats,rng:W.rng,roads:W.roads});
  // Weather later wraps every road surface separately.
  lane.onBeforeCompile=()=>assert.fail('ran a second rain hook');
  const shader={uniforms:{},fragmentShader:'#include <metalnessmap_fragment>'};
  mats.hupanRoad.onBeforeCompile(shader);
  assert.equal(prepared,1);
  assert.equal(shader.uniforms.driveStone.value,stone);
  assert.match(shader.fragmentShader,/texture2D\(driveStone,p\*/);
  assert.match(shader.fragmentShader,/scuffed\*seam/);
});

test('tyre support matches the original lane across the inlay and its ends',()=>{
  const mesh=(material,b,I)=>({isMesh:true,material,geometry:{
    index:{array:I},attributes:{position:{array:b.P}}}});
  const X=[],Z=[];
  for(let i=5;i<=519;i++)for(const offset of [-2.6,0,2.6]){
    const [x,z,tx,tz]=W.at(road,i);
    X.push(x-tz*offset);
    Z.push(z+tx*offset);
  }
  const heights=(...children)=>parkingHeights(X,Z,{children},mats,W.ground);
  const original=heights(mesh(lane,source,before));
  const actual=heights(mesh(lane,source,source.I.subarray(0,source.ni)),
    mesh(mats.hupanRoad,batch,batch.I.subarray(0,batch.ni)));
  assert.deepEqual(actual,original);
  assert.ok(!onHupanPaving(road,8.99)&&onHupanPaving(road,9));
  assert.ok(onHupanPaving(road,516)&&!onHupanPaving(road,516.01));
  assert.ok(!onHupanPaving(W.roads[5],50));
});
