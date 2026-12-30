import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {clubPlan,clubStation,clubLift,clubCut,bays,stops,entrances} from '../club-parking.js';
import {clubStreet} from '../club-street.js';
import {yiyunPoint as at} from '../yiyun-parking.js';
import {breezePools,breezeLift} from '../breeze-pools.js';
import {crescentBlocked} from '../crescent-club.js';
import {zebraCrossings} from '../tactile.js';
import {speedHumps} from '../speed-humps.js';
import {obstructedParking} from '../parking-clearance.js';
import {roadIndex,blocksTravelLane} from '../navigation.js';

import {lotGround,courtPoint,inLot} from '../club-lot.js';
import {carLow} from '../models.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const {D,roads,ground}=W,r=roads[20],{roadH}=roadIndex(roads);
const estate=W.pts(D.estate[0]),cars=D.clubKerb.cars;
const solids=[],parts=[],mesh={},signs=[];
const plants=clubStreet({...W,buf:m=>mesh[m]??=new W.Buf(),
  box:(m,x,y,z,w,h,d)=>parts.push([x,y,z,w,h,d]),
  cyl:(m,x,y,z,r,h)=>parts.push([x,y,z,r,h,r]),
  sign:(...args)=>signs.push(args),solid:(...p)=>solids.push(p),
  V:(...p)=>new T.Vector3(...p),beam:(m,a,b)=>parts.push([a.x,a.y,a.z,.035,.035,a.distanceTo(b)])});
function check(x,z){
  assert.ok(W.inside(estate,x,z),[x,z].join());
  assert.ok(!breezePools.some(p=>W.inside(p,x,z)));
}
function open(x,z,pad,except){
  for(const q of cars.concat(D.yiyunCourt.cars)){
    if(q===except)continue;
    const [X,Z,,A]=q,c=Math.cos(A/100),s=Math.sin(A/100),u=x-X/10,v=z-Z/10;
    assert.ok(Math.abs(u*c-v*s)>1.12+pad||Math.abs(u*s+v*c)>2.52+pad,[X,Z,x,z].join());
  }
  for(const [X,Z,w,d,a] of solids){
    const c=Math.cos(a),s=Math.sin(a),u=x-X,v=z-Z;
    assert.ok(Math.abs(u*c-v*s)>w/2+pad||Math.abs(u*s+v*c)>d/2+pad,[X,Z,x,z].join());
  }
}

test('both shuttle boxes, the cream booth and the pool walk stay on the estate side',()=>{
  assert.equal(clubPlan(D),D);
  const stale={...D,clubKerb:null};
  assert.equal(clubPlan(stale),stale);
  for(const [a,b,s] of [...bays,...stops,...entrances])for(let d=a+.01;d<b;d+=.1){
    const p=at(d,s*5.2),[u,t]=clubStation(...p);
    check(...p);
    assert.ok(Math.abs(u-d)<1e-6&&Math.abs(t-s*5.2)<1e-6);
    assert.ok(clubCut(...p,20)&&!clubCut(...p,14));
    assert.equal(clubLift(...p),.171);
    assert.equal(clubLift(...at(d,s*2.8)),0);
  }
  for(const row of parts){
    const [x,,z,w,h,d]=row;
    check(x,z);
    assert.ok(row.every(Number.isFinite)&&Math.min(w,h,d)>0);
  }
  for(const b of Object.values(mesh)){
    assert.ok(b.I.slice(0,b.ni).every(i=>i<b.nv));
    for(let i=0;i<b.nv*3;i+=3){
      check(b.P[i],b.P[i+2]);
      assert.ok(Number.isFinite(b.P[i+1]));
    }
  }
});

test('all models fit the marked spaces and avoid the pool walk and the adjacent gate',()=>{
  const blocked=obstructedParking(D.items);
  assert.equal(cars.length,34);
  for(const q of cars){
    const [x,z,,a]=q,c=Math.cos(a/100),s=Math.sin(a/100);
    assert.ok(!blocked(...q)&&!blocksTravelLane(x/10,z/10,roadH,a/100));
    assert.ok(!crescentBlocked({x:x/10,z:z/10,k:4,...D.clubKerb.paint.get(q)}));
    for(const v of [-2.54,0,2.54])for(const u of [-1.137,0,1.137]){
      const X=x/10+u*c+v*s,Z=z/10-u*s+v*c;
      check(X,Z);open(X,Z,0,q);
      assert.ok(W.roadGap(X,Z)>.19);
      assert.equal(clubLift(X,Z),.171);
      assert.ok(!D.crescent.plan.some(b=>W.inside(W.pts(b[4]),X,Z)));
      assert.equal(breezeLift(X,Z,ground),0);
    }
  }
  for(const {x,z} of plants){check(x,z);open(x,z,.19)}
  for(let t=4;t<21.8;t+=.125)for(const d of [673.63,674.41,675.33]){
    const p=at(d,t);
    open(...p,.42);assert.equal(clubLift(...p),.171);
  }
});

test('shuttle boards face the correct lane and the raised walk reaches both zebra ends',()=>{
  assert.deepEqual(signs.slice(0,2).map(t=>t[0]),Array(2).fill(['邨巴通道','请勿泊车']));
  for(const [i,[a,b]] of stops.entries()){
    const [X,Z]=at((a+b)/2,0),[,x,,z,yaw]=signs[i];
    assert.ok((X-x)*Math.sin(yaw)+(Z-z)*Math.cos(yaw)>4.81);
  }
  const marks=zebraCrossings(roads);
  assert.ok(marks.get(r).includes(724.5));
  const stale={...r,p:r.p.with(22,[-1088.8,526.7])};
  assert.ok(!zebraCrossings(roads.with(20,stale)).get(stale).includes(724.5));
  for(let d=722.5;d<=726.5;d+=.1)for(const t of [-5.07,5.07]){
    const p=at(d,t);
    open(...p,.45);assert.ok(!clubCut(...p,20));
  }
  const hump=speedHumps(roads,roadH,[]).find(t=>t.r===r&&t.d===736.5);
  assert.ok(hump?.table&&hump.half===3.54&&hump.count===12);
  for(const a of [-.94,.94])for(const b of [-3.54,3.54])open(...hump.point(a,b),.12);
});

test('the boarding area, rear walk and crossing landing are connected on the club slope',()=>{
  for(let d=692.45;d<732.84;d+=.088)for(const dt of [-.542,0,.542]){
    const [x,z]=at(d,11.293+dt);
    open(x,z,.326);
    check(x,z);
    assert.equal(clubLift(x,z),.171);
  }
  for(const [d,a,b] of [[693.17,10.44,20.57],[716.59,5.76,11.6],[724.5,5.73,11.58]]){
    for(let t=a;t<b;t+=.088)for(const dt of [-.55,0,.55]){
      const [x,z]=at(d+dt,t);
      check(x,z);
      open(x,z,.33);
      const h=clubLift(x,z);
      assert.ok(h>=.171&&h<=.26);
      if(d===724.5&&t<6.1)assert.equal(h,.26);
    }
  }
  const {P,nv}=mesh.pave;
  let matched=0;
  for(let i=0;i<nv;i++){
    const x=P[i*3],z=P[i*3+2],[d,t]=clubStation(x,z)??[];
    if(t>10.35&&t<12.23&&d>692.28&&d<732.95){
      assert.ok(Math.abs(P[i*3+1]-ground(x,z)-clubLift(x,z))<.00008);
      matched++;
    }
  }
  assert.ok(matched>500);
});

test('the one-way club drive opens beyond the parking line between two stone gateposts',()=>{
  const isOpen=(d,t,clearance)=>{
    const [x,z]=at(d,t);
    check(x,z);open(x,z,clearance);
    assert.equal(clubLift(x,z),.171);
    for(const tree of plants)assert.ok(Math.hypot(tree.x-x,tree.z-z)>clearance+.25);
  };
  for(let t=3.87;t<21.79;t+=.12)for(const d of [673.024,674.57,675.86])isOpen(d,t,.415);
  for(let d=650.62;d<674.61;d+=.09)for(const t of [11.058,11.53,11.98])isOpen(d,t,.317);
  for(let t=13.66;t<18;t+=.063)isOpen(672.164,t,.301);
  for(const p of [[672.46,17.1],[677.97,17.1]])isOpen(...p,.39);
  assert.ok(!clubLift(...at(671.57,8))&&!clubLift(...at(678.19,8)));
  const piers=parts.filter(([, , ,w,h])=>w===1.022&&h===.071);
  assert.equal(piers.length,2);
  const [[x,,z],[X,,Z]]=piers;
  const span=Math.hypot(x-X,z-Z);
  assert.ok(span>8.1&&span<8.7,span);
  const arrow=parts.find(([, , ,w,h])=>w===.041&&h===2.818);
  const [d,t]=clubStation(arrow[0],arrow[2]);
  assert.ok(d<672.59&&t>10&&t<11);
  const booth=parts.find(([, , ,w,h])=>w===1.788&&h===1.314);
  assert.ok(clubStation(booth[0],booth[2])[0]>678.69);
});

test('all five hillside cars sit on the terrace and the third stall is empty',()=>{
  const bed=lotGround(ground),lane=mesh.lane;
  const surface=new T.BufferGeometry(),mats={lane:new T.MeshBasicMaterial()};
  surface.setAttribute('position',new T.Float32BufferAttribute(lane.P.slice(0,lane.nv*3),3));
  surface.setIndex(Array.from(lane.I.slice(0,lane.ni)));
  const scene=new T.Scene();
  scene.add(new T.Mesh(surface,mats.lane));
  const row=cars.filter(([x,z])=>inLot(x/10,z/10));
  assert.equal(row.length,5);
  const a=row.map(([x,z,,s])=>({x:x/10,z:z/10,s:s/100}));
  const m=new Float32Array(a.length*16);
  for(const [i,{x,z,s}] of a.entries())
    new T.Matrix4().makeRotationY(s).setPosition(x,ground(x,z),z).toArray(m,i*16);
  poseParkedCars({a,m},Array(8).fill([carLow().g]),scene,mats,bed);
  const samples=[];
  for(let i=0;i<a.length;i++)for(const u of [-.82,.82])for(const v of [-1.35,1.35]){
    const {x,y,z}=new T.Vector3(u,0,v).applyMatrix4(new T.Matrix4().fromArray(m,16*i));
    samples.push([x,z,y]);
  }
  assert.equal(samples.length,20);
  for(let u=.01;u<21.17;u+=.092)for(const v of [-1.723,-.834,.29]){
    const [x,z]=courtPoint(u,v);
    samples.push([x,z]);
    check(x,z);
    open(x,z,.31);
    assert.ok(W.roadGap(x,z)>.25);
  }
  for(let v=.33;v<6.23;v+=.082){
    const [x,z]=courtPoint(11.06,v);
    open(x,z,.352);
  }
  const h=parkingHeights(samples.map(p=>p[0]),samples.map(p=>p[1]),scene,mats,bed);
  for(const [i,[x,z,y]] of samples.entries()){
    if(y!=null)assert.ok(Math.abs(h[i]-y)<.012,[x,z,h[i]-y].join());
    assert.ok(Math.abs(h[i]-bed(x,z)-clubLift(x,z))<.006,[x,z,h[i]-bed(x,z)].join());
  }
  const lane1112=roads[1112];
  for(let d=lane1112.len-58;d<lane1112.len;d+=.097){
    const [x,z,u,v]=W.at(lane1112,d);
    for(const t of [-2.25,0,2.25]){
      const X=x-v*t,Z=z+u*t;
      assert.equal(bed(X,Z),ground(X,Z));
      assert.equal(clubLift(X,Z),0);
    }
  }
});

test('club planting kerbs follow the slope but leave the boarding gap and zebra open',()=>{
  const {P,nv}=mesh.plain;
  const seen=[0,0,0];
  for(let k=0;k<nv*3;k+=3){
    const [x,y,z]=P.subarray(k,k+3),[d,t]=clubStation(x,z)??[];
    if(!(d>695&&d<732&&t>6.64&&t<12.46)||Math.abs(y-ground(x,z)-.279)>.0001)continue;
    if(t>12.24)seen[0]++;
    else{
      assert.ok(t<6.81&&d<722.28&&(d<714.29||d>718.78));
      seen[d<715?1:2]++;
    }
  }
  for(const n of seen)assert.ok(n>=20);
  const [x,,z]=parts.find(([, , ,r,h])=>r===.279&&h===.628);
  const [d,t]=clubStation(x,z);
  assert.ok(d>718.79&&t+.279<6.648&&t-.279>5.95);
});
