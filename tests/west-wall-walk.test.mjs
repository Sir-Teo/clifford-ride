import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {westWallWalk} from '../west-wall-walk.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),road=W.roads[243];

for(const side of [-1,1])test('Road 243 keeps pairs inside the estate along side '+side,()=>{
  let previous=westWallWalk(5,side).offset;
  for(let k=50;k<=(road.len-5)*10;k++){
    const d=k/10,[x,z,u,v]=W.at(road,d);
    const {offset,mix,turn}=westWallWalk(d,side);
    assert.equal(mix,1);
    assert.ok(Math.abs(offset-previous)<.021);
    previous=offset;
    assert.ok(offset-turn>road.w*.23+1.25+.32);
    if(side>0||d>=70)assert.equal(offset,5);
    else if(d>=15&&d<=17)assert.ok(offset+turn<road.w/2);
    else if(d>=22&&d<=55)assert.ok(offset+turn<4.5);
    for(const s of [-1,1]){
      const lateral=side*offset+s*turn;
      assert.ok(W.inside(estate,x+s*.42*u-v*lateral,z+s*.42*v+u*lateral));
    }
  }
});
