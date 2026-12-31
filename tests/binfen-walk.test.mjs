import test from 'node:test';
import assert from 'node:assert/strict';
import snapshot from '../data/map.json' with {type:'json'};
import {restoreMap} from '../map-snapshot.js';
import {roadIndex} from '../navigation.js';
import {mapBike} from '../map-bike.js';
import {catalogue} from '../explore-places.js';
import {ridePoint} from '../explore-position.js';
import {at} from '../road-surface.js';
import {westCourtLift} from '../wonderland-west-plan.js';
import {wonderCourtLift} from '../wonderland-court.js';
import {binfenWalks} from '../binfen-walk.js';

const map=restoreMap(structuredClone(snapshot));
const {nearRoad}=roadIndex(map.mapRoads);
const sites=catalogue(map,snapshot.pins);
const routes=map.mapRoads.filter(r=>r.binfen);

test('both Binfen walks start on streets and lead back to them under normal walking input',()=>{
  assert.deepEqual(snapshot.walks.filter(r=>r.binfen),binfenWalks());
  assert.ok(!map.roads.some(r=>r.binfen));
  for(const [i,r] of routes.entries()){
    const [x,z]=r.p.at(-1);
    const walker=mapBike(map,nearRoad,ridePoint(map.mapRoads,x,z));
    assert.equal(walker.road,r);
    for(let n=0;n<Math.round((r.len-4)/.09);n++)walker.step(.05,1,0);
    assert.ok(Math.hypot(walker.x-r.p[0][0],walker.z-r.p[0][1])<.05);
    assert.equal(walker.road.i,[282,568][i]);
  }
});

test('every selectable centreline start lands on the raised approach in 3D',()=>{
  for(const [i,r] of routes.entries()){
    const lift=i===0?westCourtLift:wonderCourtLift;
    for(let d=4;d<=r.len-4;d+=.1){
      const [x,z]=at(r,d);
      assert.ok(lift(x,z)>0,[x,z].join(','));
    }
  }
});

test('the two podium cuts bring seven tower starts at least 19 m closer',()=>{
  const streets=map.mapRoads.filter(r=>!r.binfen);
  for(const n of [10,11,12,13,14,17,18]){
    const {x,z}=sites.all.find(s=>s.zh==='祈福缤纷汇'+n+'座');
    const before=ridePoint(streets,x,z),after=ridePoint(map.mapRoads,x,z);
    assert.equal(after.r,routes[n<=13?0:1]);
    const distance=p=>Math.hypot(p.x-x,p.z-z);
    assert.ok(distance(before)-distance(after)>19);
  }
});
