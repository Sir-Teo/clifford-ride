import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,seg} from '../navigation.js';
import {warningStrip,zebraCrossings} from '../tactile.js';
import {laneMarks} from '../road-markings.js';
import {speedHumps,humpField} from '../speed-humps.js';
import {schoolParking,schoolVerge} from '../college-road.js';
import {pergolaFence,pergolaYard} from '../school-pergola.js';
import {academyFront,schoolPlant} from '../academy-front.js';

W.setData(data);W.prepRoads();
const {roads,ground,D}=W,r=roads[192],marks=zebraCrossings(roads),crossings=[];
for(const [road,ds] of marks)for(const d of ds)crossings.push([...W.at(road,d).slice(0,2),road.w/2]);
const {roadH}=roadIndex(roads),cut=W.kerbCuts(D.bays);
const strips=speedHumps(roads,roadH,crossings),lift=humpField(strips);

test('both rows of triangles straddle the crossing without rubber ridges or centre paint',()=>{
  assert.ok(schoolVerge(roads));
  const stale=roads.with(409,roads[408]);
  assert.deepEqual(academyFront({roads:stale}),[]);
  assert.ok(!zebraCrossings(stale).get(r).includes(468.5));
  assert.deepEqual(marks.get(r).filter(d=>d>310&&d<650),[468.5]);
  // The villa end of the zebra meets a planted bed, not a side walk.
  assert.deepEqual([-1,1].map(k=>!!warningStrip(r,468.5,k,cut,()=>false)),[true,false]);
  const tables=strips.filter(t=>t.r===r&&!t.slab&&t.d>310&&t.d<650);
  assert.deepEqual(tables.map(t=>t.d),[433.5,481.5]);
  for(const t of tables){
    assert.ok(t.table&&!t.centred&&t.count===20);
    for(const v of [-3,-1,1,3]){
      assert.ok(lift(...t.point(0,v))>.049);
      for(const k of [-1,1])assert.equal(lift(...t.point(k*1.01,v)),0);
    }
    for(const school of [true,false])for(const [a,b] of laneMarks(r,marks.get(r),school))
      assert.ok(b<t.d-.94||a>t.d+.94);
  }
  for(const z of [-243.8,20.2])assert.equal(lift(239.5,z),0);
});

test('the school shoulders and the closed garden door sit inside the estate and clear the footways',()=>{
  const frame=[],walls=[],rails=[],labels=[],estate=W.pts(D.estate[0]),other=new W.Buf(),noop=()=>{};
  const cars=academyFront({...W,box:noop,cyl:noop,ball:noop,beam:noop,V:(...p)=>new T.Vector3(...p),
    solid:(...p)=>walls.push(p),fence:p=>rails.push(p),buf:()=>other,at:(...a)=>a,
    put:(m,g,p)=>{if(p[0]===229.45&&Math.abs(p[2]+128.4)<.7)frame.push([g,p])},sign:(...p)=>labels.push(p)});
  // Both runs stop at the pergola, whose own fence steps back round it.
  assert.deepEqual(rails.map(p=>p.map(q=>q[0])),[[253.25,253.25],[250.5,253.25,253.25]]);
  assert.deepEqual([rails[0][0],rails[1][2]],[pergolaFence[0],pergolaFence.at(-1)]);
  assert.ok(walls.some(([x,z,w,d])=>x===229.45&&z===-128.4&&d>1.3));
  const header=frame.find(([,p])=>p[2]===-128.4);
  const bends=frame.filter(([g])=>g.type==='TorusGeometry');
  assert.equal(bends.length,2);
  for(const [{parameters:{radius}},[,y,z,yaw]] of bends){
    const post=frame.find(([g,p])=>g.type==='CylinderGeometry'&&Math.abs(p[2]-z+radius*Math.sin(yaw))<1e-8);
    assert.ok(post&&Math.abs(post[1][1]+post[0].parameters.height/2-y)<1e-8);
    assert.ok(Math.abs(y+radius-header[1][1])<1e-8);
    assert.ok(Math.abs(Math.abs(z+128.4)-header[0].parameters.height/2)<1e-8);
  }
  for(const [mid,len] of [[-359,68],[-224.625,80.75],[-280.2,30.4]])assert.ok(walls.some(([x,z,w,d])=>x===253.25&&Math.abs(z-mid)<1e-6&&Math.abs(d-len)<1e-6));
  assert.equal(labels.length,5);
  for(const [x,z,w,d] of walls){
    assert.ok(W.inside(estate,x,z)&&Math.min(...estate.map((a,i)=>seg(x,z,a,estate[(i+1)%estate.length])[0]))>365);
    if(x<220)assert.ok(W.roadGap(x,z)>.49);
    else assert.ok(x+w/2<232.5||x-w/2>246.55);
  }
  const kept=D.items.map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>!schoolPlant(t));
  assert.equal(cars.length,55);
  for(const t of cars){
    assert.ok(schoolParking(t.x,t.z)&&cut(245.2,t.z,r)&&cut(233.93,t.z,r));
    assert.ok(cars.every(q=>q===t||Math.abs(q.z-t.z)>2.85));
    assert.deepEqual(kept.filter(q=>Math.abs(q.x-t.x)<=2.86&&Math.abs(q.z-t.z)<=1.25),[],t.z+' tree');
    for(const [x,z,w,d] of walls)assert.ok(Math.abs(t.x-x)>w/2+2.58||Math.abs(t.z-z)>d/2+1.02);
  }
});

test('the two recreation scooters sit in a break in the hedge behind the cast covers',async()=>{
  const {collegeVerges}=await import('../college-verges.js');
  const {parkingHeights,poseParkedCars}=await import('../parking-pose.js');
  const {collegeLids}=await import('../school-divider.js');
  const walls=[],bufs={},noop=()=>{},env={...W,box:noop,ball:noop,cyl:noop,beam:noop,
    at:noop,put:noop,sign:noop,fence:noop,V:(...p)=>new T.Vector3(...p),
    buf:m=>bufs[m]??=new W.Buf(),solid:(...p)=>walls.push(p)};
  const cars=academyFront(env),bikes=collegeVerges(env).filter(t=>t.k===5&&t.z> -353&&t.z< -349&&t.x>245);
  assert.equal(bikes.length,2);
  const trees=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>
    t.k===0&&t.x>=246&&t.x<255&&t.z> -359&&t.z< -343&&!schoolPlant(t));
  const mats={westPaver:{}},scene={children:[{isMesh:true,material:mats.westPaver,geometry:bufs.westPaver.geo()}]};
  const m=new Float32Array(16*bikes.length);
  for(const [i,t] of bikes.entries())
    new T.Matrix4().makeRotationY(t.s).setPosition(t.x,0,t.z).toArray(m,16*i);
  poseParkedCars({a:[],m:[]},[],scene,mats,ground,{a:bikes,m});
  for(const [i,t] of bikes.entries()){
    for(const [x,z,w,d] of walls)
      assert.ok(Math.abs(t.x-x)>w/2+1.05||Math.abs(t.z-z)>d/2+.45,[t.x,t.z,x,z,w,d].join());
    for(const q of trees)assert.ok(Math.hypot(t.x-q.x,t.z-q.z)>1.47);
    for(const q of cars)assert.ok(Math.abs(t.x-q.x)>3.6||Math.abs(t.z-q.z)>1.5);
    const pose=new T.Matrix4().fromArray(m,16*i);
    for(const [u,rise] of [[-.57,.0271],[.662,0]]){
      const {x,y,z}=new T.Vector3(0,rise,u).applyMatrix4(pose);
      const [h]=parkingHeights([x],[z],scene,mats,ground);
      assert.ok(h>ground(x,z)+.1&&Math.abs(h-y)<.003,[x,z,h-y,h-ground(x,z)].join());
    }
  }
  const lids=collegeLids.filter(([d])=>d>242&&d<243.2);
  assert.equal(lids.length,2);
  for(const [d,v] of lids){
    const [x,z,u,w]=W.at(r,d);
    assert.ok(x-w*v+.46<245.3&&Math.abs(z+u*v-bikes[0].z)<4);
  }
  const {P,nv}=bufs.lane;
  for(let i=0;i<nv;i++)if(P[i*3+2]>-352&&P[i*3+2]<-349&&P[i*3]>244)
    assert.ok(P[i*3]>245.3);
});

test('a walker crosses the lawn, passes under the pergola and reaches every seat',async()=>{
  const walls=[],noop=()=>{};
  const {schoolPergola}=await import('../school-pergola.js');
  for(const compact of [true,false]){
    walls.length=0;
    schoolPergola({...W,compact,V:(...p)=>new T.Vector3(...p),box:noop,cyl:noop,beam:noop,solid:(...p)=>walls.push(p),buf:()=>({quad:noop})});
    const free=(x,z)=>walls.every(([a,b,w,d])=>Math.abs(x-a)>w/2+.34||Math.abs(z-b)>d/2+.34);
    for(let x=pergolaYard.front;x<260.4;x+=.1)assert.ok(free(x,-45.45+1.8),[x,compact].join());
    for(let z=-52+3;z<-39;z+=.1)assert.ok(free(255.4,z),[z,compact].join());
    assert.equal(walls.filter(([,,w,d])=>w===.4&&d===.4).length,12);
    for(const [x,z] of walls)assert.ok(W.inside(W.pts(D.estate[0]),x,z));
  }
});
