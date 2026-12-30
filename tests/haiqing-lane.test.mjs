import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {eastLane,eastLanePlan} from '../haiqing-lane-plan.js';
import {eastMouth,apronLift} from '../haiqing-lane.js';
import {channelPlan} from '../haiqing-channel-plan.js';
import {approach,fitHaiqing,haiqingBlocked} from '../haiqing-site.js';
import {entryLevels,gardenEntryLift} from '../haiqing-south-entry.js';
import {laneNorth} from '../haiqing-service.js';
import {segmentDistance,rideable,cruiseRoad,roadIndex,blocksTravelLane} from '../navigation.js';
import {obstructedParking} from '../parking-clearance.js';
import {zebraCrossings} from '../tactile.js';
import {carLow} from '../models.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const {D,ground}=W,roads=W.roads.slice(),path=roads[462],{roadH}=roadIndex(roads);
const zone=W.pts(D.zones[3][3]),estate=W.pts(D.estate[0]);
const inside=(x,z)=>assert.ok(W.inside(zone,x,z)&&W.inside(estate,x,z),[x,z].join());
const gap=(x,z,r=path)=>Math.min(...r.p.slice(1).map((p,j)=>segmentDistance(x,z,r.p[j],p)));
const cells={},boxes=[],cylinders=[];
const env={...W,walls:[],box:(...p)=>boxes.push(p),
  cyl:(...p)=>cylinders.push(p),buf:m=>cells[m]??=new W.Buf()};
const bikes=eastMouth(env);
const clear=(x,z)=>Math.min(...env.walls.map(w=>segmentDistance(x,z,w.slice(0,2),w.slice(2))));
const {paint,bays,empty}=D.eastLane;
const cars=[...paint].map(([row,t])=>({x:row[0]/10,z:row[1]/10,s:row[3]/100,...t}));
const near=D.items.filter(([x,z])=>x>=-6230&&x<=-5100&&z>=2810&&z<=3330)
  .map(([X,Z,k,S])=>({x:X/10,z:Z/10,k,s:S/100})).filter(t=>!haiqingBlocked(t));

test('the unnamed garden lane keeps both nodes and clears 458 and 461',()=>{
  assert.equal(D.zones[3][0],'海晴居');
  assert.ok(rideable(path)&&!cruiseRoad(path));
  assert.deepEqual(path.p,eastLane);
  assert.deepEqual([path.p[0],path.p.at(-1)],W.pts(data.roads[462][5]));
  const {L,len,...record}=path;
  assert.deepEqual(record,map.roads[462]);
  assert.equal(record.w,3);
  assert.ok(len>115&&len<116);
  for(let d=0;d<len;d+=.087){
    const [X,Z,tx,tz]=W.at(path,d);
    for(const u of [-2.026,-.65,0,.65,2.49]){
      const x=X-tz*u,z=Z+tx*u;
      inside(x,z);
      if(Math.abs(u)>.65)continue;
      assert.ok(clear(x,z)>.78);
      for(const t of near.concat(bikes)){
        if(Math.abs(t.z-z)>4)continue;
        if(t.k===4)assert.ok(Math.abs(x-t.x)>2.94||Math.abs(t.z-z)>1.75);
        else assert.ok(Math.hypot(x-t.x,z-t.z)>(t.k===2?t.s+.27:t.k===5?1.42:.49));
      }
    }
  }
});

test('the four sloping northern entries meet the new paving at their true surface heights',()=>{
  const sites=D.haiqing.sites;
  assert.deepEqual(sites.filter(laneNorth).map(s=>s.index),[57,58,59,60]);
  for(const site of sites.filter(s=>s.lane.i===462)){
    const s=fitHaiqing(site,ground);
    const {door,flights,stops,floor}=entryLevels(s,ground);
    const pt=(u,v)=>[s.x+s.fz*u+s.fx*v,s.z-s.fx*u+s.fz*v];
    if(laneNorth(s)){
      assert.equal(flights.length,4);
      for(const [a,b,h,H,n] of flights){
        assert.ok(a<b&&h>=H);
        if(n)assert.ok((h-H)/n<=.164);
        else assert.equal(h,H);
      }
    }
    for(const [u,y,v] of stops){
      const [x,z]=pt(u,v);
      inside(x,z);
      assert.ok(Math.abs(W.roadGap(x,z))<.021);
      assert.ok(Math.abs(gardenEntryLift(x,z,sites,ground)-(y-floor(u,v)))<1e-5);
    }
    for(const u of [-1.24,-.65,0,.65,1.24]){
      let last;
      for(let v=door+.56;v<s.reach+u*s.lane.slope+.018;v+=.044){
        const [x,z]=pt(u,v);
        inside(x,z);
        const h=gardenEntryLift(x,z,sites,ground);
        assert.ok(h>.128);
        if(last!==undefined)assert.ok(Math.abs(last-h-ground(x,z))<.025);
        else assert.ok(Math.abs(h+ground(x,z)-s.base)<1e-5);
        last=h+ground(x,z);
      }
    }
    for(const t of near.concat(bikes)){
      if(Math.abs(t.x-s.x)>5)continue;
      const d=segmentDistance(t.x,t.z,pt(0,door),pt(0,s.reach));
      assert.ok(d>1.27+(t.k===2?t.s:t.k===4?2.93:t.k===5?1.11:.42));
    }
  }
});

test('four realigned cars, the empty slot, the existing covered car and seven hidden references',()=>{
  const seed=channelPlan({...data,eastGardenBays:new Set(),haiqing:D.haiqing,haiqingCorner:true},new Set());
  const graded=new Set(),trial=eastLanePlan(seed,approach,graded);
  assert.equal(eastLanePlan(D,approach,new Set()),D);
  const changed={...seed,roads:seed.roads.with(462,seed.roads[460])};
  assert.equal(eastLanePlan(changed,approach,new Set()),changed);
  assert.equal(trial.items.length,seed.items.length);
  assert.equal(trial.bays.length,seed.bays.length+1);
  assert.deepEqual(graded,bays);
  const moved=[0,0,0,0,0];
  for(const [i,t] of trial.items.entries()){
    const old=seed.items[i];
    if(old===t)continue;
    moved[t[2]]++;
    assert.equal(t[2],old[2]);
    for(const [x,z] of [old,t])inside(x/10,z/10);
    assert.ok(!haiqingBlocked({x:t[0]/10,z:t[1]/10,k:t[2],s:t[3]/100}));
  }
  assert.deepEqual(moved,[5,0,12,0,4]);
  const hidden=D.items.filter(([x,z,k])=>x>=-6100&&x<=-5200&&z>=3080&&z<=3110&&k===4);
  assert.equal(hidden.length,7);
  for(const [x,z,k,s] of hidden){
    assert.ok(D.bays.some(([X,Z])=>X===x&&Z===z));
    assert.ok(haiqingBlocked({x:x/10,z:z/10,k,s:s/100}));
  }
  assert.equal(cars.length,5);
  const stripes=zebraCrossings(roads);
  for(const [i,d] of [[458,8.8],[459,roads[459].len-8.8]]){
    const [x,z]=W.at(roads[i],d);
    assert.ok(stripes.get(roads[i]).includes(d));
    for(const t of cars)assert.ok(Math.hypot(t.x-x,t.z-z)>roads[i].w/2+4.6);
  }
  assert.ok(cars.some(t=>t.x===-614.8&&t.z===297.1&&t.silverCover==='orange'));
  const blocked=obstructedParking(D.items);
  for(const slot of bays){
    const [X,Z,A]=slot,x=X/10,z=Z/10,w=Z>3000?1.398:1.75;
    assert.ok(!blocked(X,Z)&&!blocksTravelLane(x,z,roadH,A/100));
    assert.equal(cars.filter(t=>t.x===x&&t.z===z).length,slot===empty?0:1);
    for(const u of [-2.9,2.9])for(const v of [-w,w]){
      const a=x+u*Math.sin(A/100)+v*Math.cos(A/100),b=z+u*Math.cos(A/100)-v*Math.sin(A/100);
      inside(a,b);
      assert.ok(W.roadGap(a,b)>.057&&clear(a,b)>.35);
    }
    for(const t of near){
      if(t.k===4)continue;
      const u=Math.max(0,Math.abs(t.x-x)-2.9),v=Math.max(0,Math.abs(t.z-z)-w);
      assert.ok(Math.hypot(u,v)>(t.k===2?t.s:t.k===3?.19:.39)+.025);
    }
  }
});

test('all street fixtures, apron and plants inside the zone, no contact with the runners',()=>{
  assert.equal(env.walls.length,18);
  assert.equal(cylinders.filter(c=>c[4]===.052).length,3);
  assert.equal(cylinders.filter(c=>c[4]===.197).length,3);
  for(const [x,z,X,Z] of env.walls)for(const [u,v] of [[x,z],[X,Z]]){
    inside(u,v);
    assert.ok(gap(u,v)>1.56);
    assert.ok(gap(u,v,roads[458])>roads[458].w/2+.84);
  }
  for(const [,x,,z,r,h] of cylinders){
    assert.ok(r>0&&h>0);
    for(const i of [-r,r])for(const j of [-r,r])inside(x+i,z+j);
    if(r===.197){
      assert.equal(apronLift(x,z),.087);
      // Both saloons have a body-width gap as they back past the posts.
      for(const Z of [305.9,308.7])assert.ok(Math.abs(z-Z)>r+1.15);
    }
  }
  for(const [,x,,z,w,h,d,,a] of boxes){
    assert.ok(w>0&&h>0&&d>0);
    for(const i of [-.5,.5])for(const j of [-.5,.5])
      inside(x+i*w*Math.cos(a)+j*d*Math.sin(a),z+j*d*Math.cos(a)-i*w*Math.sin(a));
  }
  for(const {P,nv,U} of Object.values(cells)){
    assert.ok(P.subarray(0,nv*3).every(Number.isFinite)&&U.subarray(0,nv*2).every(Number.isFinite));
    for(let j=0;j<nv;j++)inside(P[j*3],P[j*3+2]);
  }
  for(const [i,{x,z,s}] of bikes.entries()){
    for(const t of [-.98,-.62,0,.67,.98]){
      const X=x+t*Math.sin(s),Z=z+t*Math.cos(s);
      inside(X,Z);
      assert.ok(gap(X,Z)>2.14&&clear(X,Z)>.53);
      for(const {x:u,z:v,s:a} of bikes.slice(0,i))
        assert.ok(segmentDistance(X,Z,[u-.76*Math.sin(a),v-.76*Math.cos(a)],
          [u+.76*Math.sin(a),v+.76*Math.cos(a)])>.49);
    }
  }
});

for(const compact of [true,false])test('all five saloons and the scooter row rest on their pads, compact='+compact,()=>{
  const scene=new T.Scene();
  for(const key of ['road','lane','pave','kerb','paint','plain','haiqingLawn'])W.mats[key]=new T.MeshBasicMaterial();
  W.roads.splice(0,W.roads.length,roads[458],path);
  try{
    W.makeRoads([...bays,...D.channelBays],compact);
    const {P,nv,U}=W.buf('haiqingLawn',-611,312);
    assert.ok(P.subarray(0,3*nv).every(Number.isFinite)&&U.subarray(0,2*nv).every(Number.isFinite));
    assert.ok(nv>350&&nv<850);
    for(let i=0;i<nv;i++)inside(P[i*3],P[i*3+2]);
    W.flush(scene);
  }finally{W.roads.splice(0,W.roads.length,...roads)}
  const instances=a=>{
    const m=new Float32Array(16*a.length);
    a.forEach(({x,z,s},i)=>new T.Matrix4().makeRotationY(s).setPosition(x,0,z).toArray(m,16*i));
    return {a,m};
  };
  const bodies=instances(cars),row=instances(bikes);
  poseParkedCars(bodies,Array(8).fill([carLow().g]),scene,W.mats,ground,row);
  const tyres=[];
  for(let i=0;i<cars.length;i++){
    const mat=new T.Matrix4().fromArray(bodies.m,16*i);
    for(const x of [-.82,.82])for(const z of [-1.35,1.35])tyres.push(new T.Vector3(x,0,z).applyMatrix4(mat));
  }
  for(let i=0;i<bikes.length;i++){
    const mat=new T.Matrix4().fromArray(row.m,16*i);
    for(const [y,d] of [[0,.662],[.027075,-.57]])tyres.push(new T.Vector3(0,y,d).applyMatrix4(mat));
  }
  const H=parkingHeights(tyres.map(p=>p.x),tyres.map(p=>p.z),scene,W.mats,ground);
  tyres.forEach((p,i)=>{
    assert.ok(H[i]-ground(p.x,p.z)>.068);
    assert.ok(Math.abs(p.y-H[i])<.004);
  });
});

test('both set-back approaches have a dropped east kerb on 458',()=>{
  const cuts=W.kerbCuts([]);
  for(const d of [5,6,7,8,9,10,111,112,113]){
    const r=roads[458],[x,z,u,v]=W.at(r,d);
    assert.ok(cuts(x-3.8*v,z+3.8*u,r,0));
    if(d>100)assert.ok(!cuts(x+3.8*v,z-3.8*u,r,0));
  }
});
