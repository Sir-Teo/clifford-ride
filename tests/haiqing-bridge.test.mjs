import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {bridgeWalk,bridgePlan,byBridge} from '../haiqing-bridge-plan.js';
import {bridgeMouth,bridgeLift} from '../haiqing-bridge.js';
import {circlePlan} from '../haiqing-circle-plan.js';
import {channelPlan} from '../haiqing-channel-plan.js';
import {approach,fitHaiqing,haiqingBlocked} from '../haiqing-site.js';
import {entryLevels,gardenEntryLift} from '../haiqing-south-entry.js';
import {segmentDistance,rideable,cruiseRoad,roadIndex,blocksTravelLane} from '../navigation.js';
import {obstructedParking} from '../parking-clearance.js';
import {carLow} from '../models.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const {D,ground}=W,roads=W.roads.slice(),path=roads[464],{roadH}=roadIndex(roads);
const zone=W.pts(D.zones[3][3]),estate=W.pts(D.estate[0]);
const inside=(x,z)=>assert.ok(W.inside(zone,x,z)&&W.inside(estate,x,z),[x,z].join());
const gap=(x,z,r=path)=>Math.min(...r.p.slice(1).map((p,j)=>segmentDistance(x,z,r.p[j],p)));
const cells={},boxes=[],cylinders=[];
const env={...W,walls:[],box:(...p)=>boxes.push(p),
  cyl:(...p)=>cylinders.push(p),buf:m=>cells[m]??=new W.Buf()};
const plants=bridgeMouth(env),bikes=plants.filter(t=>t.k===5),trees=plants.filter(t=>t.k===0);
const clear=(x,z)=>Math.min(...env.walls.map(w=>segmentDistance(x,z,w.slice(0,2),w.slice(2))));
const {paint,bays}=D.bridgeWalk;
const cars=[...paint].map(([row,t])=>({x:row[0]/10,z:row[1]/10,s:row[3]/100,...t}));
const near=D.items.filter(([x,z])=>x>=-6230&&x<=-5100&&z>=1980&&z<=2450)
  .map(([X,Z,k,S])=>({x:X/10,z:Z/10,k,s:S/100})).filter(t=>!haiqingBlocked(t));

test('the garden lane beside the arched bridge keeps both nodes and clears 458 and 461',()=>{
  assert.equal(D.zones[3][0],'海晴居');
  assert.ok(rideable(path)&&!cruiseRoad(path));
  assert.deepEqual(path.p,bridgeWalk);
  assert.deepEqual([path.p[0],path.p.at(-1)],W.pts(data.roads[464][5]));
  const {L,len,...record}=path;
  assert.deepEqual(record,map.roads[464]);
  assert.equal(record.w,3);
  assert.ok(len>110&&len<112);
  for(let d=0;d<len;d+=.087){
    const [X,Z,tx,tz]=W.at(path,d);
    for(const u of [-2.026,-.65,0,.65,2.96]){
      const x=X-tz*u,z=Z+tx*u;
      inside(x,z);
      if(Math.abs(u)>.65)continue;
      assert.ok(clear(x,z)>.78);
      for(const t of near.concat(plants)){
        if(Math.abs(t.z-z)>4)continue;
        if(t.k===4)assert.ok(Math.abs(x-t.x)>2.94||Math.abs(t.z-z)>1.75);
        else assert.ok(Math.hypot(x-t.x,z-t.z)>(t.k===2?t.s+.27:t.k===5?1.42:.49));
      }
    }
  }
});

test('all seven entries meet the new paving at their true surface heights',()=>{
  const sites=D.haiqing.sites;
  assert.deepEqual(sites.filter(byBridge).map(s=>s.index),[33,34,35,36,46,47,48]);
  for(const site of sites.filter(s=>s.lane.i===464)){
    const s=fitHaiqing(site,ground);
    const {door,flights,stops,floor}=entryLevels(s,ground);
    const pt=(u,v)=>[s.x+s.fz*u+s.fx*v,s.z-s.fx*u+s.fz*v];
    if(s.row==='D'){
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
    for(const t of near.concat(plants)){
      if(Math.abs(t.x-s.x)>5)continue;
      const d=segmentDistance(t.x,t.z,pt(0,door),pt(0,s.reach));
      assert.ok(d>1.27+(t.k===2?t.s:t.k===4?2.93:t.k===5?1.11:.42));
    }
  }
});

test('five cars clear the gate walks and nine raw references remain hidden',()=>{
  const circle=circlePlan({...data,haiqingWalk:true,haiqing:D.haiqing,eastLane:true},new Set());
  const seed=channelPlan(circle,new Set());
  const graded=new Set(),trial=bridgePlan(seed,approach,graded);
  assert.equal(bridgePlan(D,approach,new Set()),D);
  const changed={...seed,roads:seed.roads.with(464,seed.roads[460])};
  assert.equal(bridgePlan(changed,approach,new Set()),changed);
  assert.equal(trial.items.length,seed.items.length);
  assert.equal(trial.bays.length,seed.bays.length);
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
  assert.deepEqual(moved,[2,0,16,1,5]);
  const lamp=trial.items.find(([x,z,k])=>k===3&&x===-6124&&z===2023);
  assert.ok(lamp&&lamp[0]>-6157+29);
  assert.ok(!trial.items.some(([x,z,k])=>k===3&&Math.abs(z-2014)<14&&x< -6157&&x> -6235));
  const hidden=D.items.filter(([x,z,k])=>x>=-6100&&x<=-5200&&z>=2200&&z<=2240&&k===4);
  assert.equal(hidden.length,9);
  for(const [x,z,k,s] of hidden){
    assert.ok(D.bays.some(([X,Z])=>X===x&&Z===z));
    assert.ok(haiqingBlocked({x:x/10,z:z/10,k,s:s/100}));
  }
  assert.equal(cars.length,6);
  assert.equal(bays.size,5);
  assert.ok(cars.some(t=>t.z===231.6&&t.c[2]>t.c[0]));
  assert.ok(cars.some(t=>t.z===234.8&&t.c[0]>t.c[2]));
  const blocked=obstructedParking(D.items);
  for(const slot of bays){
    const [X,Z,A]=slot,x=X/10,z=Z/10,w=1.398;
    assert.ok(!blocked(X,Z)&&!blocksTravelLane(x,z,roadH,A/100));
    assert.equal(cars.filter(t=>t.x===x&&t.z===z).length,1);
    for(const u of [-2.9,2.9])for(const v of [-w,w]){
      const a=x+u*Math.sin(A/100)+v*Math.cos(A/100),b=z+u*Math.cos(A/100)-v*Math.sin(A/100);
      inside(a,b);
      assert.ok(W.roadGap(a,b)>.046&&clear(a,b)>.24);
    }
    for(const t of near){
      if(t.k===4)continue;
      const u=Math.max(0,Math.abs(t.x-x)-2.9),v=Math.max(0,Math.abs(t.z-z)-w);
      assert.ok(Math.hypot(u,v)>(t.k===2?t.s:t.k===3?.19:.39)+.025);
    }
  }
});

test('all street fixtures, trees and plants inside the zone, no contact with the runners',()=>{
  for(const x of [-609.77,-601.23])for(const d of [-.65,0,.65])
    for(let z=226.09;z<228.73;z+=.042){
      assert.equal(bridgeLift(x+d,z),.106);
      assert.ok(clear(x+d,z)>1.3);
    }
  assert.equal(env.walls.length,11);
  assert.equal(cylinders.filter(c=>c[4]===.043).length,2);
  assert.equal(cylinders.filter(c=>c[4]===.155).length,4);
  for(const [x,z,X,Z] of env.walls)for(const [u,v] of [[x,z],[X,Z]]){
    inside(u,v);
    assert.ok(gap(u,v)>1.51);
    assert.ok(gap(u,v,roads[458])>roads[458].w/2+.84);
  }
  for(const [,x,,z,r,h] of cylinders){
    assert.ok(r>0&&h>0);
    for(const i of [-r,r])for(const j of [-r,r])inside(x+i,z+j);
  }
  for(const [,x,,z,w,h,d,,a=0] of boxes){
    assert.ok(w>0&&h>0&&d>0);
    for(const i of [-.5,.5])for(const j of [-.5,.5])
      inside(x+i*w*Math.cos(a)+j*d*Math.sin(a),z+j*d*Math.cos(a)-i*w*Math.sin(a));
  }
  for(const {P,nv,U} of Object.values(cells)){
    assert.ok(P.subarray(0,nv*3).every(Number.isFinite)&&U.subarray(0,nv*2).every(Number.isFinite));
    for(let j=0;j<nv;j++)inside(P[j*3],P[j*3+2]);
  }
  assert.equal(trees.length,19);
  for(const [i,{x,z,s}] of trees.entries()){
    assert.ok(gap(x,z)>4.28&&clear(x,z)>1.6);
    for(const u of [-1,1])for(const v of [-1,1])inside(x+u*6.25*s,z+v*6.25*s);
    for(const {x:X,z:Z,k} of near.concat(trees.slice(0,i)))
      if(k<2)assert.ok(Math.hypot(x-X,z-Z)>3.8);
  }
  assert.equal(bikes.length,5);
  for(const [i,{x,z,s}] of bikes.entries()){
    for(const t of [-.98,-.62,0,.67,.98]){
      const X=x+t*Math.sin(s),Z=z+t*Math.cos(s);
      inside(X,Z);
      assert.ok(gap(X,Z)>2.06&&clear(X,Z)>.53);
      for(const {x:u,z:v,s:a} of bikes.slice(0,i))
        assert.ok(segmentDistance(X,Z,[u-.76*Math.sin(a),v-.76*Math.cos(a)],
          [u+.76*Math.sin(a),v+.76*Math.cos(a)])>.49);
    }
  }
});

for(const compact of [true,false])test('all six vehicles and the scooter row rest on their pads, compact='+compact,()=>{
  const scene=new T.Scene();
  for(const key of ['road','lane','pave','kerb','paint','plain','haiqingLawn'])W.mats[key]=new T.MeshBasicMaterial();
  W.roads.splice(0,W.roads.length,roads[458],path);
  try{
    W.makeRoads([...bays,...D.channelBays],compact);
    const {P,nv,U}=W.buf('haiqingLawn',-611,226);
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

test('four square uprights stand on a continuous sloping slab beside the west bridge return',()=>{
  const feet=boxes.filter(([m,x,,z,w])=>m==='plain'&&x===-612.09&&w===.373);
  assert.equal(feet.length,4);
  for(const [,x,y,z,w,h,d] of feet){
    assert.equal(w,d);
    assert.ok(y<ground(x,z)+bridgeLift(x,z));
    assert.ok(y+h>ground(x,z)+.44);
  }
  const {P,nv}=cells.kerb;
  for(let i=0;i<3*nv;i+=3){
    const [x,y,z]=P.slice(i,i+3);
    if(z<228)continue;
    assert.ok(Math.abs(y-ground(x,z)-.123)<.0001);
  }
  for(let z=228.35;z<231.71;z+=.06){
    assert.equal(bridgeLift(-611.31,z),.123);
    assert.ok(clear(-611.31,z)>.5);
  }
  const cost=boxes.length*12+cylinders.reduce((sum,c)=>sum+4*c[7],0)
    +Object.values(cells).reduce((sum,b)=>sum+b.ni/3,0);
  assert.ok(cost<=1950,cost);
  assert.equal(cells.metal.ni,22*4*6);
});
