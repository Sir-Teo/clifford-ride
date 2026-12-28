import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {shoreRings,compactShore} from '../shore-compact.js';
import {onShoreWalk} from '../shore-towers.js';
import {roadIndex} from '../navigation.js';

W.setData(data);
W.prepRoads();
const tops=structuredClone(roofs),batches={},boxes=[],walls=[],night=[],canvas=[];
const buf=m=>batches[m]??=new W.Buf();
const noop=()=>{},gradient=()=>({addColorStop:noop});
const cv=(width,height)=>{
  canvas.push(width*height);
  return [{width,height},new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},
    {get:(o,k)=>o[k]??noop})];
};
const mats={foyer:new T.MeshStandardMaterial()};
const state=compactShore({...W,tops,mats,walls,night,cv,tx:c=>new T.Texture(c),
  buf,box:(...args)=>boxes.push(args),cyl:noop,put:noop,at:noop});

test('nine fitted shells need matching rings and preserve all original roof heights',()=>{
  const matches=shoreRings({D:W.D,tops});
  assert.equal(matches.length,9);
  assert.equal(matches.filter(t=>t.floors===5).length,7);
  for(const t of matches){
    const altered=tops.with(tops.indexOf(t),{...t,p:t.p.slice().reverse()});
    assert.deepEqual(shoreRings({D:W.D,tops:altered}),[]);
  }
  assert.deepEqual(tops.map(t=>t.top),roofs.map(t=>t.top));
  assert.ok(walls.length>250);
  assert.ok(state.items.length>500);
  assert.ok(state.lift(1370.7,357.2)>0);
});

test('compact doors match the existing 14 and 12 tower groups and connect to the road',()=>{
  const towers=tops.filter(t=>t.lobby);
  assert.equal(towers.filter(t=>t.floors===30).length,14);
  assert.equal(towers.filter(t=>t.floors===17).length,12);
  const {nearRoad}=roadIndex(W.roads);
  for(const {lobby:e} of towers){
    const x=e.x-e.apron*e.dz,z=e.z+e.apron*e.dx;
    assert.ok(onShoreWalk(x,z));
    const gap=e.horizon?6:2;
    if(e.horizon)assert.ok(onShoreWalk(x+3*e.dx,z+3*e.dz));
    assert.ok(!onShoreWalk(x+gap*e.dx,z+gap*e.dz));
    const hit=nearRoad(x,z);
    assert.ok(hit.e>=0&&hit.e<1,JSON.stringify([e.name,hit.e]));
    assert.ok(!tops.some(t=>W.inside(t.p,x,z)));
  }
  const twelve=towers.find(t=>t.lobby.north&&t.name==='12座').lobby;
  assert.equal(twelve.edge,9);
  assert.ok(Math.abs(twelve.apron-6.95)<.02);
  const six=towers.find(t=>t.lobby.south&&t.name==='6座').lobby;
  assert.equal(six.edge,9);
  assert.ok(Math.abs(six.apron-4.62)<.02);
  assert.equal(towers.filter(t=>t.lobby.horizon).length,12);
  for(const {lobby:e} of towers)if(e.south){
    const lift=(u,d)=>state.lift(e.x+u*e.dx-d*e.dz,e.z+u*e.dz+d*e.dx);
    assert.equal(lift(0,2),.065);
    assert.equal(lift(8.8,2),.067);
    assert.equal(lift(0,e.apron+1),0);
  }
  assert.equal(batches.shorePlate.nv,24*4);
  assert.equal(batches.shoreGlass.nv,14*8);
});

test('compact courtyard glass and numbers use small sheets with finite coordinates',()=>{
  assert.ok(canvas.reduce((a,b)=>a+b)*4<768*1024);
  assert.ok(night.some(([m])=>m===mats.shoreRooms));
  assert.ok(night.some(([m])=>m===mats.shoreLens));
  for(const m of ['shorePlate','shoreRooms']){
    const b=batches[m];
    for(const f of b.U.subarray(0,b.nv*2))assert.ok(f>=0&&f<=1);
  }
  for(const b of Object.values(batches)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.U.subarray(0,b.nv*2).every(Number.isFinite));
  }
  for(const [,x,y,z,w,h,d] of boxes){
    assert.ok(Number.isFinite(x+y+z+w+h+d)&&w>0&&h>0&&d>0);
  }
});
