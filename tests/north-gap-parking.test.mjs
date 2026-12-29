import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {northGapParking} from '../north-gap-parking.js';
W.setData(data);W.prepRoads();

test('only parked cars intruding on 561, 688 and 439 are cleared',()=>{
  const omitted=data.items.filter(([x,z,k])=>northGapParking({k,x:x/10,z:z/10},W.roads));
  assert.equal(omitted.length,23);
  for(const [x,z,k] of omitted){
    assert.equal(k,4);
    assert.ok(!data.bays.some(([a,b])=>a===x&&b===z));
    const road=W.roads[x>15000?561:z>0?688:439];
    let min=Infinity;
    for(let s=0;s<=road.len;s+=.25){
      const [X,Z]=W.at(road,s);
      min=Math.min(min,Math.hypot(x/10-X,z/10-Z));
    }
    assert.ok(min<(road.c===9?2.4:2.9),[x,z,min].join(','));
    assert.ok(!northGapParking({x:x/10,z:z/10,k:0},W.roads));
    assert.ok(!northGapParking({x:x/10,z:z/10,k:4},[]));
  }
});
