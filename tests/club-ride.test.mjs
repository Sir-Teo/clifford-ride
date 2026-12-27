import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {narrowLaneTarget,rideable} from '../navigation.js';
import {clubLook,clubTrip,clubSpeed,clubView} from '../club-ride.js';

W.setData(data);W.prepRoads();
const trip=clubTrip(W.roads),lane=W.roads[614];
const close=(x,y,t=1e-6)=>assert.ok(Math.abs(x-y)<t,`${x} vs ${y}`);

test('the club ride follows the two-way lane south along the west facade',()=>{
  assert.equal(trip.length,140);
  assert.equal(trip.segments.length,1);
  assert.equal(trip.turns.length,0);
  assert.equal(trip.segments[0].dir,-1);
  assert.equal(trip.segments[0].r,lane);
  assert.ok(rideable(lane)&&trip.length/clubSpeed>60);
  assert.deepEqual(trip.course,[W.at(lane,157).slice(0,2),W.at(lane,17).slice(0,2)]);
  for(const stale of [null,{...lane,c:2},{...lane,one:1},{...lane,w:6},{...lane,p:lane.p.toReversed()},
    {...lane,p:lane.p.with(1,[618,-897])}]){
    assert.equal(clubTrip(W.roads.with(614,stale)),null);
  }
});

test('the angled parking row never forces a steering correction',()=>{
  const cars=W.D.items.filter(([x,z,k])=>k===4&&x>6100&&x<6300&&z> -8800&&z< -7200)
    .map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
  assert.ok(cars.length>=15);
  for(let d=0;d<=trip.length;d+=.25){
    const {r,d:q,dir}=trip.target(d);
    const [x,z,dx,dz]=W.at(r,q),tx=dx*dir,tz=dz*dir,side=r.w*.2;
    const [u,v]=narrowLaneTarget(x,z,tx,tz,side,r.w,{get:()=>cars});
    close(u,x-tz*side);close(v,z+tx*side);
    close(trip.project({x:u,z:v},d).position,Math.min(trip.length,d+6));
  }
});

test('a gentle sweep under the crossing keeps the clock and corner entrance in frame',()=>{
  let old;
  for(let d=0;d<=trip.length;d+=.125){
    const v=clubView(d,trip.length-d);
    assert.ok(v.pan>0&&v.pan<2.1&&v.tilt>=.16&&v.tilt<.75);
    if(old){
      assert.ok(Math.abs(v.pan-old.pan)*8*clubSpeed<.27);
      assert.ok(Math.abs(v.tilt-old.tilt)*8*clubSpeed<.10);
    }
    old=v;
    const yaw=trip.pose.h-v.pan;
    const [x,z]=trip.point(d);
    const across=X=>z-(X-x+1.1)/Math.tan(yaw);
    if(d===30)assert.ok(v.pan<.2&&v.tilt>.42);
    if(d>=51&&d<=69)close(across(635),-808.7,.5);
    if(d>=119)close(across(647),-747,1);
  }
});

test('pool, sprayer, frog and tennis presets have distinct close sightlines',()=>{
  assert.equal(clubLook('#club'),undefined);
  assert.equal(clubLook('#ride18'),undefined);
  for(const [name,target] of [['waterpark',[713,37,-800]],['splash',[707,35,-805]],
      ['frog',[764,45,-830]],['tennis',[648,49,-826]]]){
    const {x,z,d,p,yaw,focus}=clubLook('#'+name),y=W.ground(x,z)+focus;
    const X=x+d*Math.sin(yaw)*Math.cos(p),Z=z+d*Math.cos(yaw)*Math.cos(p),Y=y+d*Math.sin(p);
    assert.ok(Y>W.ground(X,Z)+1.5&&p>0&&p<1.45);
    const [u,v,w]=target;
    const cosine=((x-X)*(u-X)+(y-Y)*(v-Y)+(z-Z)*(w-Z))/(d*Math.hypot(u-X,v-Y,w-Z));
    assert.ok(cosine>Math.cos(.42),`${name} subject too far off axis`);
  }
});

test('the west lane frames the crest, clock dial and stone threshold together',()=>{
  const {x,z,d,p,yaw,focus,fov}=clubLook('#clubclock');
  const X=x+d*Math.sin(yaw)*Math.cos(p),Y=W.ground(x,z)+focus+d*Math.sin(p);
  const Z=z+d*Math.cos(yaw)*Math.cos(p);
  close(X,618,.02);close(Z,-808.7);
  assert.ok(Y-W.ground(X,Z)>1.6&&Y-W.ground(X,Z)<2.6);
  for(const [a,h] of [[634.64,49.56],[634.94,42.69],[632,31.3]]){
    const elevation=Math.atan2(h-Y,a-X);
    assert.ok(Math.abs(elevation+p)<fov*Math.PI/360-.01);
  }
});
