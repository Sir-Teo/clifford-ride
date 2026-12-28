import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {breezeTrip,breezeView,breezeSpeed} from '../breeze-ride.js';
import {breezeModel} from '../breeze-site.js';
import {blocksBreezeSign} from '../breeze-signs.js';
import {seg} from '../navigation.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();

test('The Breeze requires the complete mapped group and both road alignments before grading',()=>{
  assert.equal(W.D.breeze.pools.length,4);
  for(const changed of [
    {buildings:data.buildings.with(1112,data.buildings[1113])},
    {areas:data.areas.with(143,null)},
    {roads:data.roads.with(20,data.roads[14])},
    {zones:data.zones.with(23,data.zones[24])}
  ]){
    const source={...data,...changed},terrain={step:12};
    assert.equal(breezeModel(source,terrain,W.box),source);
  }
});

test('Western circuit follows both bends and returns on the opposite leg past the oval to the fire lane',()=>{
  const trip=breezeTrip(W.roads),{length}=trip;
  assert.ok(Math.abs(length-984)<.05);
  assert.equal(breezeTrip(W.roads.with(20,null)),null);
  const legs=trip.segments.map(s=>s.dir*s.r.i).filter((n,i,a)=>!i||a[i-1]!==n);
  assert.deepEqual(legs,[20,14,-20]);
  for(const s of trip.segments){
    const [x,z]=trip.point((s.from+s.to)/2);
    assert.ok(seg(x,z,s.a,s.b)[0]<.001);
  }
  for(let d=0;d<length-.25;d+=.25){
    const [x,z]=trip.point(d),[X,Z]=trip.point(d+.25);
    assert.ok(Math.hypot(x-X,z-Z)<.25001);
    assert.equal(blocksBreezeSign(x,z,3.8),false);
    const a=breezeView(d,length-d),b=breezeView(d+.25,length-d-.25);
    assert.ok(Math.abs(a.pan-b.pan)*4*breezeSpeed<.21);
    assert.ok(Math.abs(a.tilt-b.tilt)*4*breezeSpeed<.16);
  }
  const [x,z]=trip.point(length),angle=trip.segments.at(-1).heading-breezeView(length,0).pan;
  const [u,v]=trip.point(934),glance=trip.segments.find(s=>s.from<=934&&s.to>=934).heading-breezeView(934,length-934).pan;
  assert.ok(Math.cos(glance-Math.atan2(-1129.7-u,v-389.86))>.992);
  const bearing=Math.atan2(-1122.02-x,z-441.88);
  assert.ok(Math.cos(angle-bearing)>.986);
});
