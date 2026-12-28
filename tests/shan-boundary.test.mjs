import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {shanBays,shanCars,shanParkingLift} from '../shan-parking.js';
import {piers,collars,northBoundary} from '../shan-boundary.js';
import {spineLids,spineGrates} from '../shan-spine.js';
import {northRuns} from '../shan-north.js';
import {seg} from '../navigation.js';
import {onWestCampus} from '../yuzheng-site.js';

W.setData(data);
W.prepRoads();
const {ground}=W,parts=[],walls=[],buffers={};
const bounds=[data.estate[0],data.zones[4][3]].map(W.pts);
const trees=northBoundary({box:(...p)=>parts.push(p),wall:(a,b)=>walls.push([a,b]),
  buf:m=>buffers[m]??=new W.Buf(),ground,lin:W.lin});
function check(x,z){
  for(const p of bounds)assert.ok(W.inside(p,x,z),[x,z].join());
  assert.ok(!onWestCampus({x,z}));
}
const here=({x,z})=>x> -1236&&x< -1194&&z< -30&&z> -45;
const bays=shanBays().map(([x,z,s])=>({x:x/10,z:z/10,s:s/100})).filter(here);
const cars=shanCars().filter(here);
const gap=({x,z,s},a,b,w,l)=>Math.hypot(
  Math.max(0,Math.abs((a-x)*Math.cos(s)-(b-z)*Math.sin(s))-w),
  Math.max(0,Math.abs((a-x)*Math.sin(s)+(b-z)*Math.cos(s))-l));

test('the stepped fence joins the gate pier and runs behind the grass blocks inside 山泉居',()=>{
  assert.deepEqual(piers[0],[-1197.26,-46.38]);
  assert.equal(walls.length,10);
  for(const [,x,y,z,w,h,d,,a=0] of parts){
    assert.ok([x,y,z,w,h,d,a].every(Number.isFinite));
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
      const X=x+u*Math.cos(a)+v*Math.sin(a),Z=z-u*Math.sin(a)+v*Math.cos(a);
      check(X,Z);
      assert.ok(!shanParkingLift(X,Z,ground));
    }
  }
  for(const t of trees){
    check(t.x,t.z);
    for(const b of bays)assert.ok(gap(b,t.x,t.z,1.75,2.9)>.22);
    for(const [a,b] of walls)assert.ok(seg(t.x,t.z,a,b)[0]>.36);
  }
});

test('eight cars beneath the canopy leave the inner footway clear',()=>{
  const inner=cars.filter(t=>t.z> -38).sort((a,b)=>b.x-a.x);
  assert.equal(inner.length,8);
  assert.equal(bays.filter(t=>t.z> -38).length,11);
  assert.equal(bays.filter(t=>t.z< -38).length,10);
  assert.ok(inner[2].parkModel===6&&inner[2].c[0]>.9&&inner[2].c[1]>.48);
  assert.ok(inner.every((t,i)=>Math.sign(Math.cos(t.s))===(i===4?1:-1)));
  for(const {offset} of northRuns[1].edge)for(const [x,z] of offset)
    for(const b of bays)assert.ok(gap(b,x,z,1.75,2.9)>.25);
});

test('the five pale collars lie flat against the same grass slabs as the parked wheels',()=>{
  assert.equal(buffers.laneIron.nv,4*5);
  assert.equal(buffers.plain.nv,4*5*20);
  for(const [x,z] of collars)for(const car of cars)assert.ok(gap(car,x,z,1.1,2.5)>.48);
  for(const [key,{nv,P}] of Object.entries(buffers))for(let i=0;i<nv;i++){
    const [x,y,z]=P.subarray(i*3,i*3+3);
    check(x,z);
    const h=shanParkingLift(x,z,ground);
    assert.ok(h>.05);
    assert.ok(Math.abs(y-ground(x,z)-h-(key==='plain'?.011:.019))<.0001);
  }
});

test('the five road covers and eight inlet pairs follow the same interior bend',()=>{
  const pick=([d])=>d>145&&d<217;
  assert.equal(spineLids.filter(pick).length,5);
  assert.equal(spineGrates.filter(pick).length,16);
  for(const [d,t] of [...spineLids,...spineGrates].filter(pick)){
    const [x,z,u,v]=W.at(W.roads[13],d);
    check(x-t*v,z+t*u);
    assert.ok(Math.abs(t)<2.5);
  }
});
