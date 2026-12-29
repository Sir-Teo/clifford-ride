import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {haiqingCheckpoint} from '../haiqing-checkpoint.js';
import {haiqingBanks} from '../haiqing-park.js';
import {seg} from '../navigation.js';

W.setData(data);
W.prepRoads();

test('the four open Watermark leaves and raised barriers clear both entrance drives',()=>{
  const boxes=[],walls=[],faces=[],mats={};
  haiqingCheckpoint({ground:W.ground,box:(...a)=>boxes.push(a),face:(...a)=>faces.push(a),
    walls,mats,tx:()=>null,cv:()=>[{},new Proxy({},{get:()=>()=>{}})]});
  assert.equal(faces.filter(([m])=>m==='haiqingScroll').length,4);
  assert.equal(Object.keys(mats).length,1);
  assert.equal(walls.length,10);
  assert.ok(boxes.length*12+faces.length*2<=1200);
  const zones=[W.pts(data.estate[0]),W.pts(data.zones[3][3])];
  for(const [,x,y,z,w,h,d] of boxes){
    assert.ok(h>0&&Number.isFinite(y+h));
    for(const p of zones)assert.ok(W.inside(p,x,z));
  }
  for(const id of [454,456]){
    const [[x,z],[u,v]]=W.roads[id].p;
    for(let i=0;i<=200;i++){
      const X=x+(u-x)*i/200,Z=z+(v-z)*i/200;
      for(const [a,b,c,d] of walls)assert.ok(seg(X,Z,[a,b],[c,d])[0]>2);
      for(const [,a,,b,w,,d] of boxes)
        assert.ok(Math.hypot(Math.max(0,Math.abs(X-a)-w/2),Math.max(0,Math.abs(Z-b)-d/2))>1.95);
    }
  }
  for(const {x,z,k,s} of haiqingBanks()){
    const dx=Math.max(0,Math.abs(x+707.77)-1.6),dz=Math.max(0,Math.abs(z-109.6)-1.9);
    assert.ok(Math.hypot(dx,dz)>s*(k===1?3.11:.85));
  }
});
