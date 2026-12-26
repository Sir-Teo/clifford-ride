import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {officeSpeed,officeTrip,officeView} from '../office-ride.js';

W.setData(data);W.prepRoads();
const trip=officeTrip(W.roads),r=W.roads[333];

test('the guide stays westbound and takes the surveyed bend under the club link',()=>{
  assert.equal(trip.length,80);
  assert.ok(officeSpeed>1.6&&officeSpeed<=1.85&&trip.length/officeSpeed>44);
  assert.equal(trip.turns.length,0);
  assert.equal(trip.segments.length,2);
  assert.deepEqual(trip.course[1],r.p[1]);
  assert.deepEqual(trip.point(0),W.at(r,18).slice(0,2));
  assert.deepEqual(trip.point(trip.length),W.at(r,98).slice(0,2));
  const [a,b]=trip.segments;
  assert.ok(Math.abs(a.heading-b.heading)<.16);
  for(const s of trip.segments){
    assert.equal(s.r,r);assert.equal(s.dir,1);
    assert.ok(s.b[0]<s.a[0]&&Math.abs(s.heading+Math.PI/2)<.18);
    assert.ok(Math.abs(s.to-s.from-Math.hypot(s.b[0]-s.a[0],s.b[1]-s.a[1]))<1e-6);
  }
  const [x,z]=trip.point(60);
  assert.ok(Math.abs(x-679.75)<.2&&z> -911&&z< -903);
  for(const stale of [null,{...r,one:0},{...r,w:6},{...r,p:r.p.with(1,[700,-900])}])
    assert.equal(officeTrip(W.roads.with(333,stale)),null);
});

test('passing the parked row keeps the full avoidance distance until the final gap',()=>{
  const car=data.items.find(([x,z,k])=>k===4&&x===6553&&z===-9102);
  for(let d=0;d<=trip.length;d+=.25){
    const aim=trip.target(d);
    assert.ok(aim.d>=18+d&&aim.d<=98&&aim.parkedReach>=3.5);
    if(d<=70)assert.equal(aim.parkedReach,6.5);
    const [x,z]=W.at(aim.r,aim.d),yaw=car[3]/100;
    assert.ok(Math.abs((x-car[0]/10)*Math.sin(yaw)+(z-car[1]/10)*Math.cos(yaw))>aim.parkedReach);
  }
});

test('the head takes in the tower, faces forward under the link and finishes looking north at the podium',()=>{
  // Ride camera yaw is -heading + pan, pitch includes a 0.165 rad downward bias.
  let previous;
  for(let d=0;d<=80;d+=.125){
    const view=officeView(d,80-d);
    assert.ok(view.pan<=0&&view.pan> -Math.PI/2&&view.tilt>=.15&&view.tilt<=.8);
    if(previous){
      assert.ok(Math.abs(view.pan-previous.pan)*8*officeSpeed<.26);
      assert.ok(Math.abs(view.tilt-previous.tilt)*8*officeSpeed<.125);
    }
    previous=view;
  }
  const yaw=d=>trip.segments[1].heading-officeView(d,80-d).pan;
  const eye=d=>{
    const [x,z]=trip.point(d),h=trip.segments[1].heading;
    return [x+Math.cos(h)*r.w*.24,z+Math.sin(h)*r.w*.24];
  };
  const [x,z]=eye(32);
  assert.ok(Math.abs(yaw(32)-Math.atan2(659.15-x,z+933.3))<.08);
  assert.ok(officeView(32,48).tilt>.7);
  assert.equal(Math.abs(officeView(60,20).pan),0);
  for(const d of [79,80]){
    const [X,Z]=eye(d);
    assert.ok(Math.abs(X+Math.tan(yaw(d))*(Z+918.6)-659.15)<1.3);
    assert.ok(officeView(d,80-d).tilt>.65);
  }
});
