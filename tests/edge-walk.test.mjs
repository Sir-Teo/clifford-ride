import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {edgeWalk} from '../edge-walk.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),road=W.roads[1049];
test('毓正小学 north edge keeps both conversation partners on the estate pavement',()=>{
  const pavement=edgeWalk(5,1);
  for(const side of [-1,1])for(let k=50;k<=(road.len-5)*10;k++){
    const d=k/10,[x,z,u,v]=W.at(road,d);
    const line=edgeWalk(d,side);
    assert.equal(line,pavement);
    assert.equal(line.mix,1);
    for(const s of [-1,1]){
      const lateral=side*line.offset+s*line.turn;
      assert.ok(Math.abs(lateral)-.32>road.w/2);
      assert.ok(W.inside(estate,x+s*.42*u-v*lateral,z+s*.42*v+u*lateral));
    }
  }
});
