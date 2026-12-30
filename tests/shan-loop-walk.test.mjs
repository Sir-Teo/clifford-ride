import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {kerbShift} from '../funing-walk.js';
import {advanceBend} from '../bend-walk.js';
import {shanLoopWalk,onShanLoop} from '../shan-loop-walk.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);
function point({r,d,side}){
  const [x,z,u,v]=W.at(r,d),f=side*shanLoopWalk(r.i,d,side).offset,t=kerbShift(r,d,f);
  return [x+u*t-v*f,z+v*t+u*f];
}
for(const dir of [-1,1])test('山泉居 keeps the inside circuit continuous in direction '+dir,()=>{
  const o={r:W.roads[12],d:80,side:1,dir};
  let last=point(o),joins=0;
  for(let j=0;j<9700;j++){
    const r=o.r;
    assert.ok(advanceBend(o,.05,W.roads,()=>.5));
    if(o.r!==r)joins++;
    assert.ok(onShanLoop(o.r.i,o.d,o.side));
    const [x,z]=point(o);
    assert.ok(W.inside(estate,x,z));
    assert.ok(Math.hypot(x-last[0],z-last[1])<.08,[o.r.i,o.d]);
    last=[x,z];
  }
  assert.equal(joins,2);
  assert.ok(o.r.i===12&&Math.abs(o.d-80)<5&&o.dir===dir);
});

test('the east fork can return a pedestrian to the entrance',()=>{
  const o={r:W.roads[13],d:1.9,side:-1,dir:-1};
  const [x,z]=point(o);
  assert.ok(advanceBend(o,.06,W.roads,()=>0));
  assert.deepEqual([o.r.i,o.side,o.dir],[12,1,-1]);
  const [X,Z]=point(o);
  assert.ok(Math.hypot(x-X,z-Z)<.08);
});
