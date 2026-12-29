import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {sceneBuildings} from '../hupan-site.js';
import {schoolBase,schoolGround,yuxianModel} from '../yuxian-site.js';
import {yuxianTrip,yuxianView,yuxianSpeed} from '../yuxian-ride.js';
import {straight,radius} from '../yuxian-sport.js';

const load=d=>{W.setData(d);W.prepRoads()};
load(data);
test('Replace only the former Yuxian high-rise in the planner, including two open courts',()=>{
  const {yuxian:site}=W.D;
  assert.equal(site.plan.length,13);
  assert.ok(site.source.includes(site.old));
  const mapped=sceneBuildings(W.D);
  assert.equal(mapped.length,site.source.length+12);
  assert.ok(!mapped.includes(site.old));
  assert.equal(mapped,site.buildings);
  assert.deepEqual(mapped.slice(-13).map(b=>b[4]),site.plan.map(s=>s.p.flat().map(v=>10*v)));
  for(const z of [272,310])assert.ok(!site.plan.some(s=>W.inside(s.p,1047,z)));
  for(const d of [
    {...data,buildings:data.buildings.with(3,data.buildings[4])},
    {...data,roads:data.roads.with(705,data.roads[704])},
    {...data,areas:data.areas.with(11,null)},
    {...data,pois:data.pois.with(25,null)}
  ])assert.equal(yuxianModel(d,null,null),d);
});

test('The playing fields are level and grading spares all nearby roads and existing foundations',()=>{
  load({...data,pois:data.pois.with(25,null)});
  assert.equal(yuxianTrip(W.roads),null);
  const checks=[];
  const add=(x,z)=>{
    if(x>868&&x<1205&&z>130&&z<435)checks.push([x,z,W.ground(x,z)]);
  };
  for(const r of W.roads){
    if(!r.p.some(([x,z])=>x>850&&x<1300&&z>110&&z<460))continue;
    for(let d=0;d<r.len;d+=.5)add(...W.at(r,d));
  }
  W.D.buildings.forEach((b,i)=>{if(i!==3)for(const [x,z] of W.pts(b[4]))add(x,z)});
  load(data);
  assert.ok(checks.length>300);
  for(const [x,z,y] of checks)assert.equal(W.ground(x,z),y);
  for(const i of [11,144,145,146,147])for(const [x,z] of W.pts(data.areas[i][1])){
    assert.ok(Math.abs(W.ground(x,z)-schoolBase+.16)<1e-4);
    assert.ok(schoolGround({x,z,k:1}));
  }
  assert.ok(Math.abs(2*straight+2*Math.PI*radius-300)<1e-6);
});

test('The ride crosses the D frontage and slows to a view of the school gate',()=>{
  const trip=yuxianTrip(W.roads);
  assert.ok(Math.abs(trip.length-358)<.1);
  assert.deepEqual([...new Set(trip.segments.map(s=>s.r.i))],[707,705]);
  assert.ok(trip.segments.every(s=>s.dir===1));
  for(let d=0;d<trip.length-.2;d+=.2){
    const [x,z]=trip.point(d),[X,Z]=trip.point(d+.2);
    assert.ok(Math.hypot(x-X,z-Z)<.2001);
    const v=yuxianView(d,trip.length-d),w=yuxianView(d+.2,trip.length-d-.2);
    assert.ok(Math.abs(v.pan-w.pan)*yuxianSpeed*5<.186);
    assert.ok(Math.abs(v.tilt-w.tilt)*yuxianSpeed*5<.1);
  }
});

test('The approach keeps the kindergarten portal clear and the school signs in view',()=>{
  const cars=data.items.filter(([x,z,k])=>schoolGround({x:x/10,z:z/10,k})&&k===4);
  assert.deepEqual(cars.map(([x,z])=>[x,z]),[[11676,1032],[11676,1094],[11677,1404],[11678,1528],
    [11679,1838],[11679,1900],[11679,1962]]);
  const trip=yuxianTrip(W.roads);
  for(const [d,x,z] of [[80,1161.6,188.4],[0,1155.57,270.93]]){
    const {pan,tilt}=yuxianView(trip.length-d,d);
    const [u,v]=trip.point(trip.length-d),[a,b]=trip.point(trip.length-d-1);
    const h=Math.atan2(u-a,b-v);
    assert.ok(Math.cos(h-pan-Math.atan2(x-u,v-z))>.976);
    assert.ok(tilt>.29&&tilt<.39);
  }
});
