import test from 'node:test';
import assert from 'node:assert/strict';
import snapshot from '../data/map.json' with {type:'json'};
import {restoreMap} from '../map-snapshot.js';
import {mapBike} from '../map-bike.js';
import {roadIndex} from '../navigation.js';
import {ridePoint} from '../explore-position.js';
import {mingduMap,mingduCourtDrive} from '../mingdu-court.js';

const map=restoreMap(snapshot),lanes=map.mapRoads.filter(r=>r.mingdu);
const {nearRoad}=roadIndex(map.mapRoads);

test('the map traces the four broad Mingdu lanes and reaches Jinfu Road through the east gate',()=>{
  assert.ok(!map.roads.some(r=>r.mingdu));
  assert.equal(lanes.length,5);
  const segments=lanes.slice(0,4).flatMap(({p,w})=>p.slice(1).map((b,i)=>[p[i],b,w/2]));
  assert.deepEqual(segments,mingduMap.paths.filter(([,,half])=>half>2));
  const [rear,west,front,east,gate]=lanes;
  const route=[...gate.p.slice(0,2),...east.p, ...rear.p.slice(0,1),...west.p.slice(1)];
  // Stay on the diagonal instead of cutting the corner at the last bend.
  for(const path of [route,[...gate.p,...front.p.slice().reverse()]]){
    const [x,z]=path[0],rider=mapBike(map,nearRoad,{x,z,h:0});
    assert.equal(nearRoad(x,z,r=>!r.foot).r.i,20);
    for(const [u,v] of path.slice(1)){
      const dist=Math.hypot(u-rider.x,v-rider.z),heading=Math.atan2(u-rider.x,rider.z-v);
      for(let i=0;i<Math.ceil(dist/.18);i++){
        rider.step(Math.min(.18,dist-i*.18)/1.8,1,0,heading);
        assert.ok(mingduCourtDrive(rider.x,rider.z),[rider.x,rider.z].join());
      }
      assert.ok(Math.hypot(u-rider.x,v-rider.z)<.01);
    }
  }
});
test('Tower 7 now starts on the rear lane instead of the perimeter road',()=>{
  const [,x,z]=map.D.buildings.find(b=>b[4]===1160);
  const p=ridePoint(map.mapRoads,x,z);
  assert.equal(p.r,lanes[0]);
  assert.ok(Math.hypot(p.x-x,p.z-z)<36);
});
