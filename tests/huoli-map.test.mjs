import test from 'node:test';
import assert from 'node:assert/strict';
import snapshot from '../data/map.json' with {type:'json'};
import {restoreMap} from '../map-snapshot.js';
import {mapBike} from '../map-bike.js';
import {ridePoint} from '../explore-position.js';
import {roadIndex} from '../navigation.js';
import {huoliMap,onHuoliBridge} from '../huoli-lake.js';
import {gateLift} from '../huoli-gate.js';

const map=restoreMap(snapshot);
const paths=map.mapRoads.filter(r=>r.huoli);
const {nearRoad}=roadIndex(map.mapRoads);

test('the open gate connects to the two tower gardens and all nine bridge spans',()=>{
  assert.equal(paths.length,4);
  assert.ok(!map.roads.some(r=>r.huoli));
  const [main,west,east,south]=paths.map(r=>r.p);
  assert.deepEqual(main.slice(-10),[...huoliMap.tracks.map(([a])=>a),huoliMap.tracks.at(-1)[1]]);
  const [x,z]=main[0],walker=mapBike(map,nearRoad,{x,z,h:0});
  assert.equal(walker.road.i,569);
  for(const [u,v] of [...main,...main.slice(4,-1).reverse(),...west.slice().reverse(),
    ...west.slice(0,2),...south,...east,...east.slice().reverse(),...main.slice(0,2).reverse()]){
    const d=Math.hypot(u-walker.x,v-walker.z),h=Math.atan2(u-walker.x,walker.z-v);
    for(let i=0;i<Math.ceil(d/.18);i++){
      walker.step(Math.min(.18,d-i*.18)/1.8,1,0,h);
      const x=Math.round(walker.x*1e6)/1e6,z=Math.round(walker.z*1e6)/1e6;
      if(z<=-666)assert.ok(onHuoliBridge(x,z),[x,z].join());
      else if(z< -603.95)assert.ok(gateLift(x,z)>0&&Math.hypot(x-37.5,z+626)>6,[x,z].join());
    }
    assert.ok(Math.hypot(walker.x-u,walker.z-v)<.01);
  }
  assert.equal(walker.road.i,569);
  assert.ok(!onHuoliBridge(34,-696));
});

test('ten Huoli starts move closer without moving the other two away from their towers',()=>{
  const old=map.mapRoads.filter(r=>!r.huoli);
  let count=0;
  for(const [,x,z,,id] of map.D.buildings)if(id>=873&&id<=884){
    const a=ridePoint(old,x,z),b=ridePoint(map.mapRoads,x,z);
    if(b.r.huoli)count++;
    assert.ok(Math.hypot(x-b.x,z-b.z)<=Math.hypot(x-a.x,z-a.z));
  }
  assert.equal(count,10);
});
