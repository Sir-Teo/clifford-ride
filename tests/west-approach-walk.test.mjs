import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {westApproachWalk} from '../west-approach-walk.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);

for(const i of [67,459])test('Road '+i+' keeps pairs inside Clifford and clear of both kerbs',()=>{
  const r=W.roads[i];
  for(const side of [-1,1]){
    let previous=5;
    for(let n=50;n<=(r.len-5)*10;n++){
      const d=n/10,[x,z,u,v]=W.at(r,d);
      const {mix,offset,turn}=westApproachWalk(i,d,side);
      assert.equal(mix,1);
      assert.ok(offset-turn>r.w/2+.32);
      assert.ok(Math.abs(offset-previous)<.016);
      previous=offset;
      if(side===1)assert.equal(offset,5);
      for(const s of [-1,1]){
        const q=offset*side+s*turn,X=x+s*u*.42-v*q,Z=z+s*v*.42+u*q;
        assert.ok(W.inside(estate,X,Z));
        if(i===67&&side<0&&Math.abs(X+305.87)<2.05)
          assert.ok(Z+.32< -586.05-.51);
        if(i===459&&side<0&&X> -685&&X< -661)
          assert.ok(Z>306.8);
      }
    }
  }
});
