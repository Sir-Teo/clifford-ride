import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {narrowLaneTarget,rideable} from '../navigation.js';
import {yardApronBlocked} from '../oldyard-apron.js';
import {platformRings} from '../oldyard-site.js';
import {flowers} from '../wonderland-plaza.js';
import {yardTrip,yardSpeed,yardView} from '../oldyard-ride.js';

W.setData(data);
W.prepRoads();
const route=yardTrip(W.roads),r=W.roads[538];
const eye=d=>{
  const [x,z,tx,tz]=W.at(r,d+8);
  return [x-tz*r.w*.24,z+tx*r.w*.24,Math.atan2(tx,-tz)];
};

test('the old platform ride keeps all nine interior bends, travelling only with the access lane',()=>{
  assert.ok(rideable(r));
  assert.equal(route.length,168);
  assert.ok(route.length/yardSpeed>85&&route.length/yardSpeed<100);
  assert.deepEqual(route.course.slice(1,-1),r.p.slice(1,10));
  assert.equal(route.turns.length,0);
  for(const s of route.segments){
    assert.ok(s.r===r&&s.dir===1);
    assert.ok(Math.abs(s.to-s.from-Math.hypot(s.b[0]-s.a[0],s.b[1]-s.a[1]))<1e-6);
  }
  for(let d=0;d<=168;d+=.25){
    const [x,z]=route.point(d);
    assert.deepEqual([x,z],W.at(r,8+d).slice(0,2));
    assert.ok(Math.abs(route.project({x,z},d).position-d)<1e-6);
  }
  for(const stale of [null,{...r,one:0},{...r,c:5},{...r,w:6},{...r,p:r.p.with(2,[250,-921])}])
    assert.equal(yardTrip(W.roads.with(538,stale)),null);
});

test('the steering target runs clear of the apron parking and the retained cars beyond the bend',()=>{
  const cars=data.items.filter(([x,z,k])=>k===4&&x>2450&&x<3900&&z< -9100&&z> -10000)
    .map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
  const parked=cars.filter(t=>!yardApronBlocked(t));
  assert.equal(cars.length,19);
  assert.equal(parked.length,2);
  for(let d=0;d<=168;d+=.125){
    const aim=route.target(d);
    assert.ok(aim.r===r&&aim.dir===1&&aim.d>=d+8&&aim.d<r.L[10]);
    const [x,z,tx,tz]=W.at(r,aim.d);
    const [u,v]=narrowLaneTarget(x,z,tx,tz,r.w*.24,r.w,{get:()=>parked});
    assert.ok(Math.abs((v-z)*tx-(u-x)*tz-r.w*.24)<1e-6);
  }
});

test('the camera takes in the eaves and bays on the right and ends facing the plaza',()=>{
  let prev;
  for(let d=0;d<=168;d+=.125){
    const view=yardView(d,168-d);
    assert.ok(view.pan<=0&&view.pan> -Math.PI/2&&view.tilt>=.15&&view.tilt<.6);
    if(prev){
      assert.ok(Math.abs(view.pan-prev.pan)*8*yardSpeed<.2);
      assert.ok(Math.abs(view.tilt-prev.tilt)*8*yardSpeed<.1);
    }
    prev=view;
  }
  assert.ok(yardView(72,96).tilt>.55);
  const angle=d=>eye(d)[2]-yardView(d,168-d).pan;
  assert.ok(W.inside(platformRings[0],...eye(72).slice(0,2)));
  const [x,z]=eye(103),bearing=angle(103);
  const across=x+(z+943)*Math.tan(bearing);
  assert.ok(across>315&&across<346);
  const [X,Z]=eye(168),[u,v]=flowers[0];
  assert.ok(Math.abs(angle(168)-Math.atan2(u-X,Z-v))<.08);
  assert.ok(yardView(168,0).tilt>.3);
});
