import test from 'node:test';
import assert from 'node:assert/strict';
import {Matrix4} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {recreationApron,gateWalkLift} from '../school-apron.js';
import {academyLift,academyBlocked} from '../academy-site.js';
import {gatePlant} from '../college-gates.js';
import {schoolPlant} from '../academy-front.js';
import {collegeVerges} from '../college-verges.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const {ground}=W,noop=()=>{};
const surface=(x,z)=>ground(x,z)+academyLift(x,z,ground);
function court(compact){
  const walls=[],buffers={},env={...W,compact,box:noop,put:noop,at:noop,cyl:noop,sign:noop,
    buf:m=>buffers[m]??=new W.Buf(),solid:(...v)=>walls.push(v)};
  recreationApron(env);
  const mats={lane:{}},scene={children:[{isMesh:true,material:mats.lane,geometry:buffers.lane.geo()}]};
  const bikes=collegeVerges({...env,buf:()=>({quad:noop}),solid:noop})
    .filter(t=>t.k===5&&t.x>=250.5&&t.z>=-351.5&&t.z<=-315);
  return {walls,buffers,mats,scene,bikes};
}

for(const compact of [true,false])test('the inside path joins Gate 5 to the gym, compact='+compact,()=>{
  const {walls,mats,scene,bikes}=court(compact);
  const trees=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>
    t.k===0&&t.z>=-351.5&&t.z<=-315&&t.x>=253&&t.x<=260.61&&!gatePlant(t)&&!schoolPlant(t));
  assert.equal(trees.length,12);
  assert.ok(trees.every(t=>!academyBlocked(t,W.D.academy.west)));
  assert.equal(gateWalkLift(254.67,-315),.148);
  assert.equal(gateWalkLift(254.67,-351.5),.055);
  assert.equal(gateWalkLift(260,-310),undefined);
  for(const x of [254.67,257.95]){
    const z=Array.from({length:2359},(_,i)=>-315.025-i*.025).filter(v=>x<257||v<=-317);
    const floor=parkingHeights(z.map(()=>x),z,scene,mats,ground,2);
    for(const [i,v] of z.entries()){
      assert.ok(Math.abs(surface(x,v)-floor[i])<.024,[x,v,surface(x,v)-floor[i]].join());
      if(i)assert.ok(Math.abs(floor[i]-floor[i-1])<.009,[x,v].join());
      for(const t of trees)assert.ok(Math.hypot(t.x-x,t.z-v)>.6);
      for(const [u,w,b,d] of walls)assert.ok(Math.abs(x-u)>b/2+.35||Math.abs(v-w)>d/2+.35);
      for(const t of bikes)assert.ok(Math.abs(t.x-x)>1.26||Math.abs(t.z-v)>.86);
    }
  }
});

test('the two groups of scooters meet the concrete at both tyres',()=>{
  const {mats,scene,bikes}=court(true);
  assert.equal(bikes.length,7);
  assert.equal(bikes.filter(t=>t.x<254).length,4);
  const m=new Float32Array(16*bikes.length),p=new Matrix4();
  for(const [i,{s,x,z}] of bikes.entries())p.makeRotationY(s).setPosition(x,0,z).toArray(m,i*16);
  poseParkedCars({a:[],m:[]},[],scene,mats,ground,{a:bikes,m});
  for(let j=0;j<m.length;j+=16){
    for(const [u,h] of [[.662,0],[-.57,.0271]]){
      const x=m[j+12]+m[j+8]*u+m[j+4]*h,z=m[j+14]+m[j+10]*u+m[j+6]*h;
      const y=m[j+13]+m[j+9]*u+m[j+5]*h;
      const [floor]=parkingHeights([x],[z],scene,mats,ground);
      assert.ok(floor>ground(x,z)+.06&&Math.abs(y-floor)<.003);
    }
  }
});

test('the round covers follow the sloping apron and the three grates cross the paint',()=>{
  const {buffers}=court(false),{P,nv}=buffers.metal;
  let grates=0,covers=0;
  for(let i=0;i<nv;i++){
    const [x,y,z]=P.subarray(i*3,i*3+3),lift=y-surface(x,z);
    if(x<257){
      assert.ok(lift>.03&&lift<.043);
      if(Math.abs(x-256.01)<.001)grates++;
    }else{
      assert.ok(lift>.013&&lift<.026);
      if(Math.abs(lift-.015)<.001)covers++;
    }
  }
  assert.equal(grates,3*2);
  assert.equal(covers,6*(16+7)*4);
});

test('nine shaded risers span the entrance between two continuously sloped stair walls',()=>{
  const {P,N,C,nv}=court(false).buffers.plain;
  let risers=0,sides=0;
  for(let i=0;i<nv;i+=4){
    const [x,,z,X,,Z,,h]=P.subarray(i*3,i*3+9);
    if(x<259.5||x>263||X>263||z< -381||z> -367)continue;
    if(Z-z>12){
      assert.equal(N[i*4],-127);
      assert.ok(C[i*4]>C[(i+2)*4]);
      assert.ok(Math.abs(h+.027-surface(x+.1675,-373.95))<.001);
      risers++;
    }
    if(Math.abs(X-x)>2.4&&Math.abs(N[i*4+2])===127){
      const slope=(P[i*3+7]-P[i*3+10])/(X-x);
      assert.ok(Math.abs(slope-.14/.329)<.001);
      sides++;
    }
  }
  assert.equal(risers,9);
  assert.equal(sides,4);
});
