import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {lane498Walk} from '../lane498-walk.js';
import {advanceBend,gardenLane} from '../bend-walk.js';

W.setData(data);
W.prepRoads();
const r=W.roads[498],estate=W.pts(data.estate[0]);

test('both lines of walking pairs stay within Clifford along both bows of 498',()=>{
  assert.equal(r.w,4.6);
  assert.equal(r.s,0);
  for(let d=0;d<=r.len;d+=.1){
    const [x,z,u,v]=W.at(r,d);
    for(const side of [-1,1]){
      const {offset,mix,turn}=lane498Walk(d,side);
      assert.equal(mix,1);
      assert.ok(offset>=2&&offset+Math.abs(turn)<r.w/2);
      for(const k of [-1,1]){
        const w=side*offset+k*turn;
        assert.ok(W.inside(estate,x-v*w+k*u*.42,z+u*w+k*v*.42));
      }
    }
  }
});

test('the east edge of 498 meets both shared edges of 蝶舞十街',()=>{
  const spur=W.roads[481];
  assert.deepEqual(r.p[1],spur.p[0]);
  for(const side of [-1,1]){
    const offset=lane498Walk(r.L[1],-1).offset;
    const shoulder=gardenLane(481,offset,side).offset*side;
    const o={r:spur,d:offset+.025,dir:-1,side};
    assert.ok(advanceBend(o,.05,W.roads,()=>0));
    assert.equal(o.r,r);
    assert.equal(o.side,-1);
    const [x,z,u,v]=W.at(r,o.d);
    const [X,Z,U,V]=W.at(spur,offset);
    assert.ok(Math.hypot(x+v*offset-X+V*shoulder,z-u*offset-Z-U*shoulder)<.02);
  }
});
