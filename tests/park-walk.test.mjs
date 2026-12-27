import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,seg} from '../navigation.js';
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
    assert.ok(Math.abs(p.P[i+1]-W.ground(x,z)-parkLift(z))<.015);
  }
});

test('the south pavement connects to each end of the park path',()=>{
  const {nearRoad}=roadIndex(W.roads);
  for(const [x,z] of [parkRoute[0],parkRoute.at(-1)]){
    const {r,e}=nearRoad(x,z);
    assert.equal(r.n,'环湖北路');
    assert.ok(e>1.7&&e<2.1);
    assert.equal(parkLift(z),W.roadY(r.c)+.11);
  }
  for(const [x,z] of parkRoute)assert.ok(parkPaving(x,z));
  assert.equal(parkPaving(336,371),false);
});

test('the bike clears trees and both animal footprints between the pads',()=>{
  const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}))
    .filter(t=>t.k<4&&t.x>290&&t.x<380&&t.z>374&&t.z<400);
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
    const {x,z,p,d,yaw,focus}=parkLook(view);
    const u=x+d*Math.cos(p)*Math.sin(yaw),v=z+d*Math.cos(p)*Math.cos(yaw);
    const h=W.ground(x,z)+focus+d*Math.sin(p)-W.ground(u,v);
    assert.ok(parkPaving(u,v)&&h>1.5&&h<2.05);
    assert.ok(cloudCover(view)>0&&cloudCover(view)<cloudCover('#lakeview'));
  }
  assert.equal(cloudCover('#ride18'),0);
});
