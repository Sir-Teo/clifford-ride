import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,seg} from '../navigation.js';
import {qianseGrove} from '../qianse-grove.js';
import {inQiansePlaza} from '../qianse.js';
import {rideStart} from '../ride-starts.js';
import {parkWalk,parkPaving,parkRoute,parkPlants,parkLook,parkLift} from '../park-walk.js';
import {cloudCover} from '../photo-views.js';

W.setData(data);
W.prepRoads();
const batches={},walls=[];
parkWalk({...W,mats:null,walls,buf:name=>batches[name]??=new W.Buf()});

test('park meshes have finite vertices, indexed faces and the painted dome',()=>{
  for(const [name,b] of Object.entries(batches)){
    assert.ok(b.ni>0&&b.ni%3===0,name);
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv),name);
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite),name);
    assert.ok(b.U.subarray(0,b.nv*2).every(Number.isFinite),name);
  }
  const b=batches.scutes;
  assert.ok(b.U.subarray(0,b.nv*2).every(x=>x>=0&&x<=1));
  // Anchor each tile to its local terrain even where the plaza spans two grid triangles.
  const p=batches.parkStone;
  for(let i=0;i<p.nv*3;i+=3){
    const x=p.P[i],z=p.P[i+2];
    assert.ok(Math.abs(p.P[i+1]-W.ground(x,z)-parkLift(x,z))<.015);
  }
});

test('both figures are inside 千色园 and the walk joins 绿怡东路 to the plaza',()=>{
  const park=W.pts(data.areas[135][1]);
  const label=data.pois.find(([name])=>name==='千色园');
  assert.ok(W.inside(park,label[2],label[3]));
  for(const b of [batches.animalPaint,batches.scutes]){
    for(let i=0;i<b.nv*3;i+=3)assert.ok(W.inside(park,b.P[i],b.P[i+2]));
  }
  for(const [x,z] of walls)assert.ok(W.inside(park,x,z)&&!inQiansePlaza(x,z));
  const [x,z]=parkRoute[0],{r,e}=roadIndex(W.roads).nearRoad(x,z);
  assert.equal(r.n,'绿怡东路');
  assert.ok(e>1.7&&e<2.1);
  assert.equal(parkLift(x,z),W.roadY(r.c)+.11);
  assert.ok(inQiansePlaza(...parkRoute.at(-1)));
  for(const [x,z] of parkRoute)assert.ok(parkPaving(x,z));
  assert.equal(parkPaving(337,390),false);
});

test('the bike clears trees and both animal footprints between the pads',()=>{
  const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}))
    .filter(t=>t.k<4&&t.x>95&&t.x<145&&t.z> -355&&t.z< -225);
  qianseGrove(items);
  parkPlants(items);
  for(const [x,z] of parkRoute)for(const t of items)if(t.k!==2)
    assert.ok(Math.hypot(x-t.x,z-t.z)>1.12,`trunk at ${t.x}, ${t.z}`);
  const start=rideStart('#parkride');
  assert.ok(walls.length>=15);
  for(let d=0;d<46;d+=.1){
    const x=start.x+Math.sin(start.h)*d,z=start.z-Math.cos(start.h)*d;
    for(const [a,b,c,e]of walls)assert.ok(seg(x,z,[a,b],[c,e])[0]>.62);
    for(const t of items)if(t.k!==2)assert.ok(Math.hypot(x-t.x,z-t.z)>.52);
  }
});
test('the photo cameras are at standing height and see filtered daylight',()=>{
  for(const view of ['#brickwalk','#tortoise']){
    const {x,z,p,d,yaw,focus}=parkLook(view,W.ground);
    const u=x+d*Math.cos(p)*Math.sin(yaw),v=z+d*Math.cos(p)*Math.cos(yaw);
    const h=W.ground(x,z)+focus+d*Math.sin(p)-W.ground(u,v);
    assert.ok(parkPaving(u,v)&&h>1.5&&h<2.05);
    assert.ok(cloudCover(view)>0&&cloudCover(view)<cloudCover('#lakeview'));
  }
  assert.equal(cloudCover('#ride18'),0);
});

test('warm light reaches the path and both figures, leaving the ends in shade',()=>{
  const mesh=batches.parkStone;
  let peak=0,end=0;
  for(let i=0;i<mesh.nv;i++){
    const alpha=mesh.C[i*4+3]/65535;
    peak=Math.max(peak,alpha);
    if(mesh.P[i*3]<110||mesh.P[i*3+2]>-277)end=Math.max(end,alpha);
  }
  assert.ok(peak>.25&&peak<.95);
  assert.equal(end,0);
  const paint=batches.animalPaint,lit=[0,0];
  for(let i=0;i<paint.nv;i++){
    const side=Number(paint.P[3*i]>120);
    lit[side]=Math.max(lit[side],paint.C[i*4+3]/65535);
  }
  assert.ok(lit.every(f=>f>.25&&f<1));
  assert.ok(batches.scutes.C.some((v,i)=>i%4===3&&v>5000));
  assert.ok(batches.walkLens.C.subarray(0,batches.walkLens.nv*4).every((v,i)=>i%4!==3||v===65535));
});

test('park planting stays separate from the uphill clipped hedge',()=>{
  assert.ok(batches.qianseLeaves.nv>10000);
  assert.equal(batches.walkLeaves,undefined);
});
