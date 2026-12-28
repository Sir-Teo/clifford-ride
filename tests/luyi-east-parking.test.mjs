import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {eastRows,eastParkingShift,luyiEastParking} from '../luyi-east-parking.js';
import {paintLanes,laneMarks} from '../road-markings.js';
import {laneTarget} from '../junction-path.js';
import {spatialHash,parkedAvoidance,seg,roadIndex,blocksTravelLane} from '../navigation.js';

W.setData(data);
W.prepRoads();
const r=W.roads[580],estate=W.pts(data.estate[0]);
const district=W.pts(data.zones.find(z=>z[0]==='祈福新邨绿怡居')[3]);
const cars=W.D.luyiEastCars.map(([x,z,k,a])=>({x:x/10,z:z/10,k,s:a/100}));

test('parallel cars fit the kerbs on 绿怡东路, clear of both turning mouths and the footway',()=>{
  assert.equal(cars.length,6);
  assert.ok(W.D.luyiEastCars.every(c=>W.D.items.includes(c)));
  assert.ok(eastRows(r)&&!eastRows({...r,w:8}));
  assert.equal(luyiEastParking(W.D),W.D);
  const stale={...data,roads:data.roads.with(580,data.roads[587])};
  assert.equal(luyiEastParking(stale),stale);
  const {roadH}=roadIndex(W.roads);
  for(const {x,z,k,s} of cars){
    assert.equal(k,4);
    assert.ok(!blocksTravelLane(x,z,roadH,s));
    for(const u of [-1.01,1.01])for(const v of [-2.5,2.5]){
      const X=x+u*Math.cos(s)+v*Math.sin(s),Z=z-u*Math.sin(s)+v*Math.cos(s);
      assert.ok(W.inside(estate,X,Z)&&W.inside(district,X,Z));
      const sides=roadH.get(X,Z);
      assert.ok(sides.some(([a,b,t])=>t===r&&seg(X,Z,a,b)[0]<4.5));
      for(const [a,b,t] of sides)if(t!==r)assert.ok(seg(X,Z,a,b)[0]>t.w/2+1);
    }
  }
});

test('each side has six marked spaces with transverse ends on the concrete',()=>{
  assert.ok(!laneMarks(r).some(([a,b])=>a<200&&b>115));
  assert.ok(laneMarks({...r,i:-1}).some(([a,b])=>a<200&&b>115));
  for(const cols of [[[-4.5],[4.5]],[[-4.5],[0],[4.5]]]){
    const batch=new W.Buf(),paint=new W.Buf(),stations=[115,200];
    for(const d of stations)for(const [x] of cols)batch.v(x,0,d,0,1,0,x,d,1,1,1);
    paintLanes(()=>paint,r,{batch,first:0,stations,cols},[]);
    const ends=[new Set(),new Set()];
    for(let i=0;i<paint.nv;i++){
      const [x,y,d]=paint.P.subarray(i*3,i*3+3);
      assert.ok(Math.abs(x)>2.4&&Math.abs(x)<4.42&&Math.abs(y-.009)<.00001);
      ends[+(x>0)].add(Math.round(d*10)/10);
    }
    assert.deepEqual(ends[0],ends[1]);
    assert.equal(ends[0].size,9);
    for(const {z} of cars)for(const edge of [-3.1,3.1])
      assert.ok(ends[0].has(Math.round((91.5-z+edge)*10)/10));
  }
});

test('opposing buses pass without meeting parked cars, including the steering lag at both ends',()=>{
  const things=spatialHash(8);
  for(const c of cars)things.put(c.x-1.5,c.z-1.5,c.x+1.5,c.z+1.5,c);
  const dodge=parkedAvoidance(things,x=>x);
  function drive(dir,bus){
    const steps=[],dt=1/30,k=1-Math.exp(-5*dt),speed=bus?7:10;
    let x,z;
    for(let d=dir>0?89:220;d>=89&&d<=220;d+=dir*dt*speed){
      const [lx,lz,u,v,cx,cz]=laneTarget({r,d,dir,plan:{}});
      const shift=eastParkingShift(cz,dir,bus);
      if(cz< -120||cz> -13)assert.equal(shift,0);
      const [X,Z]=dodge(lx+v*shift,lz-u*shift,u,v,cx,cz,bus?2.4:2.05);
      x??=X;z??=Z;
      assert.ok(Math.abs(k*(X-x))<.08);
      x+=k*(X-x);z+=k*(Z-z);
      for(const c of cars)if(Math.abs(z-c.z)<(bus?7.94:5.21))
        assert.ok(Math.abs(x-c.x)>(bus?2.37:2.06));
      steps.push([x,z]);
    }
    return steps;
  }
  for(const bus of [true,false]){
    const north=drive(1,bus),south=drive(-1,bus);
    for(const [x,z] of north)for(const [X,Z] of south)if(Math.abs(z-Z)<10.7)
      assert.ok(x-X>2.84);
  }
});
