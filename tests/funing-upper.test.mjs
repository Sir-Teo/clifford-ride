import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {upperFuning} from '../funing-walk.js';

W.setData(data);
W.prepRoads();
const ring=W.pts(W.D.estate[0]);
for(const i of [672,689,692,693])test('continuous upper street walking lines inside Clifford on '+i,()=>{
  const r=W.roads[i];
  for(const side of [-1,1]){
    let last=upperFuning(i,0,side).offset;
    for(let d=0;d<=r.len;d+=.2){
      const {offset,turn}=upperFuning(i,d,side);
      assert(Math.abs(offset-last)<.051);
      last=offset;
      const [x,z,u,v]=W.at(r,d);
      for(const k of [-1,1]){
        const t=offset*side+k*turn;
        assert(W.inside(ring,x-v*t+k*u*.42,z+u*t+k*v*.42));
      }
    }
  }
});
