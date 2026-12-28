import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {springGrade} from '../spring-grade.js';
import {springRoad,springPoint,springStation,springCut,springLane,springLift} from '../spring-lane.js';
import {springStreet,dividers} from '../spring-street.js';
import {shanBasin} from '../shan-site.js';
import {zebraCrossings} from '../tactile.js';
import {laneMarks} from '../road-markings.js';
import {speedHumps} from '../speed-humps.js';
import {obstructedParking} from '../parking-clearance.js';
import {roadIndex,blocksTravelLane} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {roads,D,ground,terr,box}=W,ring=W.pts(D.estate[0]),r=roads[20];
const {roadH}=roadIndex(roads);
const raw=()=>Float32Array.from(data.terrain.h,h=>h/20);
const inside=(x,z)=>assert.ok(W.inside(ring,x,z),[x,z].join());
const index=(x,z)=>(z-box[2])/12*terr.nx+(x-box[0])/12;

test('all Spring Garden grid cells and their full support lie inside 祈福新邨',()=>{
  const H=raw(),grid={...terr,H},old=H.slice();
  assert.ok(D.springApproach&&D.springLane);
  assert.ok(springGrade(D,grid,box));
  let count=0;
  for(let i=0;i<H.length;i++){
    if(old[i]===H[i])continue;
    count++;
    const x=box[0]+i%terr.nx*12,z=box[2]+Math.floor(i/terr.nx)*12;
    assert.ok(x>=-1198&&x<=-1078&&z>=92&&z<=260);
    for(const dx of [-12,12])for(const dz of [-12,12])inside(x+dx,z+dz);
  }
  assert.equal(count,91);
  assert.equal(springGrade(D,grid,box),false);
  const changed=raw();
  changed[index(-1114,248)]+=.2;
  const original=changed.slice();
  assert.equal(springGrade(D,{...terr,H:changed},box),false);
  assert.deepEqual(changed,original);
  assert.equal(springGrade({...D,roads:D.roads.with(20,D.roads[14])},{...terr,H:old},box),false);
  assert.equal(springLane(D),D);
});

function profile(road,z0,z1){
  let cross=0,grade=0;
  for(let d=0;d<road.len-2;d+=.1){
    const [x,z,u,v]=W.at(road,d);
    if(z<z0||z>z1)continue;
    const [X,Z,U,V]=W.at(road,d+2),h=road.w/2;
    cross=Math.max(cross,Math.abs(ground(x-h*v,z+h*u)-ground(x+h*v,z-h*u))/road.w);
    for(const t of [-h,0,h]){
      const a=x-t*v,b=z+t*u,c=X-t*V,e=Z+t*U;
      grade=Math.max(grade,Math.abs(ground(a,b)-ground(c,e))/Math.hypot(a-c,b-e));
    }
  }
  return {cross,grade};
}
test('both sides of the school approach and the loop clear the former bank',()=>{
  const spring=profile(r,110,252),loop=profile(roads[15],120,210);
  assert.ok(spring.cross<.024&&spring.grade<.045);
  assert.ok(loop.cross<.054&&loop.grade<.085);
  const {H}=terr;
  try{
    terr.H=raw();
    shanBasin(terr,box,ground);
    const original=profile(r,110,252);
    assert.ok(original.cross>.244&&original.grade>.15);
    assert.ok(profile(roads[15],120,210).grade>.228);
  }finally{terr.H=H}
  // From the north end of the brick pavement to the last parked car.
  for(let z=134;z<=218;z+=.5){
    for(let x=-1114;x<=-1108;x+=.5)assert.ok(Math.abs(ground(x,z)-ground(-1114,z))<.22);
  }
});

const solids=[],parts=[],mesh={},signs=[];
springStreet({...W,buf:m=>mesh[m]??=new W.Buf(),
  box:(m,x,y,z,w,h,d)=>parts.push([x,y,z,w,h,d]),
  sign:(...args)=>signs.push(args),solid:(...p)=>solids.push(p),
  V:(...p)=>new T.Vector3(...p),beam:(m,a,b)=>parts.push([a.x,a.y,a.z,.035,.035,a.distanceTo(b)])});

test('the stop and both approaches stay inside the estate and leave the zebra open',()=>{
  assert.ok(springRoad(r)&&!springRoad({...r,p:r.p.with(30,[0,0])}));
  for(const b of Object.values(mesh))for(let j=0;j<b.nv;j++)inside(b.P[j*3],b.P[j*3+2]);
  assert.ok(parts.length>220&&signs.length===1);
  for(const [x,y,z,w,h,l] of parts){
    assert.ok([x,y,z,w,h,l].every(Number.isFinite)&&Math.min(w,h,l)>0);
    inside(x,z);
  }
  const stripes=zebraCrossings(roads).get(r);
  assert.ok(stripes.includes(1102.5));
  for(const t of [-4.2,4.2]){
    const p=springPoint(1102.5,t);
    assert.equal(springLift(...p),0);
    assert.equal(springCut(...p,20),false);
  }
  for(const [x,z,w,l] of solids){
    const [d,t]=springStation(x,z);
    assert.ok(Math.abs(d-1102.5)>1.75+w/2);
    assert.ok(Math.abs(t)-l/2>3.8||Math.abs(t)+l/2<.4);
  }
  const tables=speedHumps(roads,roadH,[]).filter(s=>s.r===r&&s.d>1025&&s.d<1128);
  assert.deepEqual(tables.map(s=>s.d),[1033.5,1084.5]);
  for(const s of tables){
    assert.ok(s.table&&s.half===3.54);
    assert.ok(laneMarks(r,stripes).every(([a,b])=>b<s.d-.94||a>s.d+.94));
    assert.ok(dividers.flat().every(d=>Math.abs(s.d-d)>1.3));
  }
  assert.equal(solids.filter(([x,z])=>Math.abs(springStation(x,z)[1])<.35).length,12);
});

test('all four relocated cars have support under every wheel outside both traffic lanes',()=>{
  const blocked=obstructedParking(D.items),{cars,paint}=D.springLane;
  assert.equal(cars.length,4);
  for(const q of cars){
    const [x,z,,a]=q,c=Math.cos(a/100),s=Math.sin(a/100);
    assert.ok(paint.has(q)&&D.items.includes(q)&&!blocked(...q));
    assert.ok(!blocksTravelLane(x/10,z/10,roadH,a/100));
    for(const v of [-2.49,0,2.49])for(const u of [-1.11,0,1.11]){
      const X=x/10+u*c+v*s,Z=z/10-u*s+v*c;
      inside(X,Z);
      assert.ok(W.roadGap(X,Z)>.19);
      assert.equal(springLift(X,Z),.171);
    }
  }
});
