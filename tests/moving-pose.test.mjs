import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import {motorRoad} from '../traffic-turns.js';
import {movingPose} from '../wheels.js';
import {approachGrade} from '../approach-grade.js';

W.setData(data);
W.prepRoads();
const flat=()=>0;
const saloon={front:1.45,rear:1.37,half:.8};
const bus={front:3,rear:3.1,half:.99};

function errors(x,z,h,axles,ground,lift){
  const {rise,pitch,bank}=movingPose(x,z,Math.sin(h),Math.cos(h),axles,ground,lift);
  const {front,rear,half}=axles;
  const result=[];
  const euler=new T.Euler(-pitch,h,bank,'YXZ');
  for(const i of [-half,half])for(const j of [-rear,front]){
    const p=new T.Vector3(i,0,j).applyEuler(euler);
    const height=ground(x+p.x,z+p.z)+lift(x+p.x,z+p.z);
    result.push(ground(x,z)+rise+p.y-height);
  }
  return result;
}

test('both axles meet a plane regardless of wheelbase, yaw, pitch and bank',()=>{
  for(const model of [saloon,bus])for(const h of [0,1.42,-1.95,Math.PI]){
    const grade=(x,z)=>32+.174*x-.12*z;
    for(const e of errors(4,3,h,model,grade,flat))assert(Math.abs(e)<1e-10);
    const table=(_,z)=>z>3.7?.05:0;
    for(const e of errors(4,3,0,model,flat,table))assert(Math.abs(e)<.00001);
  }
});

test('four-point fit across the estate including curves, steep verges and junctions',()=>{
  let sum=0,large=0,count=0,roads=0;
  for(const r of W.roads.filter(motorRoad)){
    roads++;
    for(let d=4;d<r.len-4;d+=7){
      const [u,v,dx,dz]=W.at(r,d);
      const x=u-dz*r.w*.23,z=v+dx*r.w*.23;
      for(const gap of errors(x,z,Math.atan2(dx,dz),saloon,W.ground,flat)){
        count++;
        sum+=gap*gap;
        if(Math.abs(gap)>.05)large++;
      }
    }
  }
  // Both tunnel ramps have a separate deck below the sampled street.
  assert.deepEqual(W.roads.filter(r=>r.ramp&&!motorRoad(r)).map(r=>r.i),[267,291]);
  assert(roads>=487&&count>80000);
  assert(Math.sqrt(sum/count)<.003);
  assert(large/count<.0005);
});

test('three outer approaches stay connected across the changing water levels',()=>{
  for(const [i,a,b] of [[131,0,268],[134,0,271],[733,148,245],[1088,0,14.5]]){
    const r=W.roads[i];
    let previous;
    for(let d=a;d<=b;d+=.1){
      const [x,z,u,v]=W.at(r,d);
      const y=W.ground(x,z);
      const left=W.ground(x+v*r.w/2,z-u*r.w/2);
      const right=W.ground(x-v*r.w/2,z+u*r.w/2);
      assert(Math.abs(right-left)<.06*r.w,'crossfall on '+i+' at '+d);
      if(previous!=null)assert(Math.abs(y-previous)<.011,'step on '+i+' at '+d);
      previous=y;
    }
  }
  // The interior side of the western pond and the upper pool stay wet.
  assert(W.ground(-2062,-508)<.7&&W.ground(-2086,-496)<.7);
  assert(W.ground(-1282,1856)<11.18);
});

test('skip the terrain patch on changed data or a different road network',()=>{
  const {h,nx,step}=data.terrain,H=Float32Array.from(h,v=>v/20);
  const original=H.slice();
  approachGrade({roads:[]},{h,nx,step,H},data.box);
  assert(H.every((v,i)=>v===original[i]));
  approachGrade(data,{h,nx,step,H},data.box);
  const changed=H.filter((v,i)=>v!==original[i]).length;
  assert(changed>60&&changed<110);
});
