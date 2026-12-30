import {westernGrade} from '../western-grade.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {parkingHeights} from '../parking-pose.js';

// Change one reference sample to disable only this overlay.
const reference=(800+1900)/12*392+(-802+2350)/12;
W.setData({...data,terrain:{...data.terrain,h:data.terrain.h.with(reference,1023)}});
const before=W.terr.H.slice();
before[reference]=51.2;
W.setData(data);
// Isolate the original cut from the later 月明轩 and 晓峰园 grades.
const earlier=before.slice(),previous=W.terr.H;
W.terr.H=earlier;
try{westernGrade(W.D,W.terr,W.box)}finally{W.terr.H=previous}
W.prepRoads();
const current=W.terr.H,roads=W.roads.slice();

test('the western bench protects the previous terrace passes and the rest of the estate',()=>{
  let count=0;
  for(let k=0;k<current.length;k++){
    if(earlier[k]===before[k])continue;
    count++;
    assert.equal(before[k],Math.fround(data.terrain.h[k]/20));
    const x=W.box[0]+k%392*12,z=W.box[2]+Math.floor(k/392)*12;
    assert.ok(x>=-1090&&x<=-646&&z>=572&&z<=860);
    assert.ok(Math.abs(earlier[k]-before[k])<12);
  }
  assert.equal(count,147);
  assert.equal(data.terrain.h[reference],1024);
});

test('the three ride starts lose the sideways tilt and keep the climb',()=>{
  function grade(H,r,d){
    W.terr.H=H;
    const [x,z,u,v]=W.at(r,d);
    const h=(a,b)=>W.ground(x+u*a+v*b,z+v*a-u*b);
    return [Math.abs(h(0,r.w/2)-h(0,-r.w/2))/r.w,Math.abs(h(2,0)-h(-2,0))/4];
  }
  try{
    for(const [id,d] of [[20,280],[20,542],[1107,4]]){
      assert.ok(grade(before,roads[id],d)[0]>.15);
      assert.ok(grade(current,roads[id],d)[0]<.02);
    }
    let climb=0;
    for(let d=202;d<605;d++){
      const [cross,slope]=grade(current,roads[20],d);
      assert.ok(cross<.035);
      climb=Math.max(climb,slope);
    }
    assert.ok(climb>.1&&climb<.13);
  }finally{W.terr.H=current}
});

for(const compact of [true,false])test('western carriageway and Yueming gate stay above terrain in '+(compact?'compact':'full')+' mode',()=>{
  const streets=[[20,150,650],[1107,0,40],[1108,0,51],[1109,0,30],[1114,0,30]];
  for(const key of ['road','lane','kerb','pave','paint','plain','laneIron'])W.mats[key]=new T.MeshBasicMaterial();
  W.roads.splice(0,W.roads.length,...streets.map(([id])=>roads[id]));
  W.makeRoads([],compact);
  const scene=new T.Scene();
  W.flush(scene);
  const X=[],Z=[];
  for(const [id,start,end] of streets){
    const r=roads[id];
    for(let d=start;d<end;d+=.25){
      const [x,z,u,v]=W.at(r,d);
      for(let a=-r.w/2+.15;a<r.w/2-.13;a+=.2){
        X.push(x+v*a);Z.push(z-u*a);
      }
    }
  }
  const Y=parkingHeights(X,Z,scene,{lane:W.mats.lane,road:W.mats.road},W.ground);
  assert.ok(Y.every((y,i)=>y-W.ground(X[i],Z[i])>.01));
});
