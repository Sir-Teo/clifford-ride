import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {eastApproachWalk} from '../east-approach-walk.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);
for(const i of [268,705])test('Eastern approach '+i+' keeps pairs on the verge inside Clifford',()=>{
  const road=W.roads[i];
  for(const side of [-1,1]){
    let previous;
    for(let k=50;k<=(road.len-5)*10;k++){
      const d=k/10,[x,z,u,v]=W.at(road,d);
      const line=eastApproachWalk(i,d,side);
      assert.equal(line.mix,1);
      if(previous)assert.ok(Math.abs(previous.offset-line.offset)<.024);
      previous=line;
      for(const s of [-1,1]){
        const lateral=side*line.offset+s*line.turn;
        assert.ok(Math.abs(lateral)-.32>road.w/2);
        assert.ok(W.inside(estate,x+s*.42*u-v*lateral,z+s*.42*v+u*lateral));
      }
    }
  }
});
