import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {lakeWestApproach} from '../lake-west-approach.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(W.D.estate[0]),r=W.roads[622];
for(const side of [-1,1])test('湖景路 on side '+side+' clears the lamp and stairs within the estate',()=>{
  let previous=5;
  for(let n=50;n<=(r.len-5)*10;n++){
    const d=n/10,[x,z,u,v]=W.at(r,d);
    const {offset,mix,turn}=lakeWestApproach(d,side);
    assert.equal(mix,1);
    assert.ok(offset-turn>r.w/2+.2);
    assert.ok(Math.abs(offset-previous)<.062);
    previous=offset;
    for(const s of [-1,1]){
      const q=offset*side+s*turn,X=x+s*u*.42-v*q,Z=z+s*v*.42+u*q;
      assert.ok(W.inside(estate,X,Z));
      assert.ok(Math.hypot(X-120.04,Z-154.02)>.42,[X,Z].join());
      for(const [a,b,h] of [[150.74,120.42,1.27],[132.48,120.135,.845]]){
        const gap=Math.hypot(Math.max(0,b-X),Math.max(0,Math.abs(Z-a)-h));
        assert.ok(gap>.32,[X,Z,gap].join());
      }
    }
  }
});
