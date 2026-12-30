import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {advanceBend,bendWalk} from '../bend-walk.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);

for(const i of [14,119,120])test('pedestrian pairs on road '+i+' stay within the estate',()=>{
  const road=W.roads[i];
  for(const side of i===120?[1]:[-1,1]){
    let last;
    for(let d=0;d<road.len;d+=.07){
      const [x,z,u,v]=W.at(road,d);
      const {offset,turn}=bendWalk(i,d,side);
      assert.ok(offset>=road.w/2-(i===119?.27:0)&&offset<=road.w/2+1.25);
      if(last)assert.ok(Math.abs(offset-last)<.03);
      last=offset;
      for(const k of [-1,1]){
        const X=x-v*(offset*side+k*turn)+k*.42*u,Z=z+u*(offset*side+k*turn)+k*.42*v;
        assert.ok(W.inside(estate,X,Z),[i,d,X,Z].join());
      }
    }
  }
});

for(const i of [119,120])test('both footway directions join around the seam on '+i,()=>{
  const r=W.roads[i];
  assert.deepEqual(r.p[0],r.p.at(-1));
  for(const dir of [-1,1]){
    const o={r,d:dir>0?r.len-.03:.03,dir,side:1};
    assert.ok(advanceBend(o,.08,W.roads,()=>0));
    assert.ok(Math.abs(o.d-(dir>0?.05:r.len-.05))<1e-6);
    assert.equal(o.r,r);
  }
});

test('the inner pavement and a planned crossing do not take the avenue exit',()=>{
  for(const [side,plan] of [[-1,null],[1,{}],[1,null]]){
    const o={r:W.roads[119],d:19.66,dir:-1,side,plan};
    advanceBend(o,.05,W.roads,()=>0);
    assert.equal(o.r.i,side<0||plan?119:7);
  }
});
