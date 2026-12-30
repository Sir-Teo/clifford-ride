import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {northAvenueWalk} from '../north-avenue-walk.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(W.D.estate[0]);

for(const i of [7,8])test('祈福大道 '+i+' keeps both walkers on the estate side of the carriageway',()=>{
  const road=W.roads[i];
  let last;
  for(let n=0;n<=road.len*10;n++){
    const d=n/10,[x,z,u,v]=W.at(road,d);
    const {offset,turn,mix}=northAvenueWalk(i,d,1);
    assert.equal(mix,1);
    assert.ok(offset-turn>=road.w/2);
    if(last)assert.ok(Math.abs(offset-last)<.09,[i,d,last,offset].join());
    last=offset;
    for(const s of [-1,1]){
      const X=x+s*.42*u-v*(offset+s*turn),Z=z+s*.42*v+u*(offset+s*turn);
      assert.ok(W.inside(estate,X,Z),[i,d,X,Z].join());
      // The path past 七街 is the 1.65 m strip in avenue-eight.js.
      if(i===7&&Z>=-517&&Z<=-342.25)assert.ok(X>=-168.55&&X<=-166.9,X);
    }
  }
});
