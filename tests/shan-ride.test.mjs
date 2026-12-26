import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {shanTrip,shanSpeed,shanView} from '../shan-ride.js';

W.setData(data);
W.prepRoads();
const trip=shanTrip(W.roads);

test('the Spring Garden ride takes the west arc through all three junctions without a shortcut',()=>{
  const {length,segments,point,turns}=trip;
  assert.deepEqual([...new Set(segments.map(s=>W.roads.indexOf(s.r)))],[22,15,12,13]);
  assert.equal(turns.length,3);
  assert.ok(length>502&&length<503&&length/shanSpeed>210);
  for(const s of segments){
    const actual=W.at(s.r,s.d);
    assert.ok(Math.hypot(actual[0]-s.a[0],actual[1]-s.a[1])<.001);
    assert.ok(!s.r.one||s.dir===1);
  }
  for(let i=1;i<length*2;i++){
    const a=point((i-1)/2),b=point(i/2);
    assert.ok(Math.hypot(b[0]-a[0],b[1]-a[1])<.501);
    assert.ok(Math.abs(W.ground(...b)-W.ground(...a))<.041);
  }
});

test('the rider looks into the pool and returns to the road before turning',()=>{
  let left=0,right=0,previous=0;
  for(let i=0;i<=Math.floor(trip.length*10);i++){
    const d=i/10,{pan,tilt}=shanView(d,trip.length-d);
    assert.ok(tilt>=0&&tilt<.33);
    assert.ok(Math.abs(pan-previous)*10*shanSpeed<.29);
    previous=pan;
    left=Math.max(left,pan);right=Math.min(right,pan);
    const [x,z]=trip.point(d);
    if(x< -1170&&Math.abs(z-168)<8)assert.ok(pan< -1);
  }
  assert.ok(left>.65&&right< -1.1);
  assert.ok(Math.abs(previous)<.001);
  for(const {position:d} of trip.turns)assert.ok(Math.abs(shanView(d,trip.length-d).pan)<.1);
});
