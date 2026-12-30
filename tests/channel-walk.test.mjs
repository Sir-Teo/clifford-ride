import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {channelWalk} from '../channel-walk.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);
for(const i of [457,458])test('海晴居 shared parking edge '+i,()=>{
  const r=W.roads[i];
  for(const side of [-1,1]){
    let previous=channelWalk(i,5,side).offset;
    for(let k=50;k<=(r.len-5)*10;k++){
      const d=k/10,[x,z,u,v]=W.at(r,d);
      const {offset,mix,turn}=channelWalk(i,d,side);
      assert.equal(mix,1);
      assert.ok(Math.abs(offset-previous)<.024);
      previous=offset;
      assert.ok(offset-turn>r.w*.23+1.25+.32);
      if(i===458&&side>0&&d>=191)assert.equal(offset,5.04);
      else if(i!==458||side<0||d<=183.8)assert.ok(offset+turn+.32<=r.w/2);
      for(const s of [-1,1]){
        const lateral=side*offset+s*turn;
        assert.ok(W.inside(estate,x+s*.42*u-v*lateral,z+s*.42*v+u*lateral));
      }
    }
  }
});
