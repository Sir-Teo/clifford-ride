import test from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {yiyunWalks,yiyunOnWalk,yiyunPoint,yiyunDrive} from '../yiyun-parking.js';
import {breezeMap} from '../breeze-pools.js';
import {segmentDistance} from '../navigation.js';
import {restoreMap} from '../map-snapshot.js';
import snapshot from '../data/map.json' with {type:'json'};

test('the two walks from road 20 join the paved drive and the bridge through the shuttle bay',()=>{
  const routes=yiyunWalks(),[drive,bridge,west]=routes;
  const road=restoreMap(structuredClone(snapshot)).roads[20];
  assert.ok(gzipSync(JSON.stringify(routes)).length<500);
  for(const {p} of [drive,bridge]){
    assert.ok(road.p.slice(1).some((b,i)=>segmentDistance(...p[0],road.p[i],b)<.01));
  }
  assert.deepEqual(west.p,[breezeMap.walk[0][0],...breezeMap.walk.map(q=>q[1])]);
  assert.deepEqual(bridge.p.at(-1),west.p[5]);
  const [stairs,approach]=breezeMap.tracks.slice(breezeMap.walk.length);
  for(const [i,[x,z]] of [approach[0],approach[1],stairs[1]].entries())
    assert.ok(Math.hypot(x-bridge.p[i+3][0],z-bridge.p[i+3][1])<.01);
  for(const r of routes){
    assert.ok(r.foot&&r.yiyun&&r.c===8&&!r.n);
    for(const [i,[x,z]] of r.p.slice(1).entries()){
      const [u,v]=r.p[i];
      for(let k=0;k<100;k++){
        const a=u+(x-u)*k/100,b=v+(z-v)*k/100;
        assert.ok(yiyunOnWalk(a,b));
        if(r===drive&&(i||k>14))assert.ok(yiyunDrive(a,b),[a,b].join());
      }
    }
  }
  assert.ok(!yiyunOnWalk(...yiyunPoint(665.75,-12))); // Closed fire gate.
  assert.ok(!yiyunOnWalk(...yiyunPoint(751.51,-4.61))); // Shuttle barrier.
  assert.ok(!yiyunOnWalk(-1118,500)); // Pool.
});
