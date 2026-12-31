import test from 'node:test';
import assert from 'node:assert/strict';
import snapshot from '../data/map.json' with {type:'json'};
import {restoreMap} from '../map-snapshot.js';
import {roadIndex,rideable} from '../navigation.js';
import {ridePoint} from '../explore-position.js';
import {catalogue} from '../explore-places.js';
import {mapBike} from '../map-bike.js';
import {aquPassageLift} from '../aqu-passage.js';
import {lawnLift} from '../aqu-lawn.js';
import {fulinPathLift} from '../bqu-walk.js';
import {linkLift} from '../cqu-links.js';

const world=restoreMap(snapshot),paths=world.mapRoads.filter(r=>r.villa);
const {nearRoad}=roadIndex(world.mapRoads),streets=roadIndex(world.roads);
function paved(x,z){
  return lawnLift(x,z)||aquPassageLift(x,z)||fulinPathLift(x,z)||linkLift(x,z);
}

test('the villa shortcuts follow existing paving and cross the numbered streets in both directions',()=>{
  assert.equal(paths.length,7);
  const crossings=new Set();
  for(const r of paths){
    assert.ok(r.foot&&r.c===8&&r.len>15&&!world.roads.includes(r));
    for(const points of [r.p,[...r.p].reverse()]){
      const [x,z]=points[0],walker=mapBike(world,nearRoad,{x,z,h:0});
      for(const [X,Z] of points.slice(1)){
        const d=Math.hypot(X-walker.x,Z-walker.z),steps=Math.ceil(d/.09);
        const h=Math.atan2(X-walker.x,walker.z-Z);
        for(let i=0;i<steps;i++){
          walker.step(d/steps/1.8,1,0,h);
          const {x,z}=walker;
          if(paved(x,z))continue;
          const road=streets.nearRoad(x,z,rideable);
          assert.ok(road?.e<.18,[x,z,road?.e].join());
          crossings.add(road.r.i);
        }
        assert.ok(Math.hypot(X-walker.x,Z-walker.z)<.001);
      }
    }
  }
  assert.deepEqual(crossings,new Set([693,672,700,699,701,258,694,695,696,697]));
});

test('all five bilingual search results start on a footpath clear of street crossings',()=>{
  const places=catalogue(world,snapshot.pins);
  const results=places.search('花园步道').filter(p=>p.r?.villa);
  assert.equal(results.length,5);
  for(const p of results){
    assert.equal(places.search(p.en)[0],p);
    assert.equal(places.search(p.zh)[0],p);
    const point=ridePoint(world.mapRoads,p.x,p.z,p.r);
    assert.ok(Math.hypot(point.x-p.x,point.z-p.z)<.001);
    assert.equal(nearRoad(p.x,p.z,rideable).r,p.r);
    assert.ok(paved(p.x,p.z));
  }
});

test('Cuihu and the palm garden have two-way map paths, separate from vehicle routing',()=>{
  const links=world.mapRoads.filter(r=>r.garden);
  assert.equal(links.filter(r=>r.garden==='E区').length,35);
  assert.equal(links.filter(r=>r.garden==='绿怡南路').length,3);
  const starts=new Set();
  for(const r of links){
    assert.ok(r.c===8&&r.foot&&r.len>15&&!world.roads.includes(r));
    const id=r.p[0].map(n=>n.toFixed(1)).join();
    assert.ok(!starts.has(id),id);
    starts.add(id);
    for(const points of [r.p,[...r.p].reverse()]){
      const [x,z]=points[0],walker=mapBike(world,nearRoad,{x,z,h:0});
      for(const [X,Z] of points.slice(1)){
        const d=Math.hypot(X-walker.x,Z-walker.z);
        walker.step(d/1.8,1,0,Math.atan2(X-walker.x,walker.z-Z));
        assert.ok(Math.hypot(X-walker.x,Z-walker.z)<.001,[id,X,Z].join());
      }
    }
  }
  const places=catalogue(world,snapshot.pins);
  for(const [zh,en] of [['棕榈步道','Palm walk'],['翠湖二十二路入口','Cuihu 22nd Road gate'],['翠湖东庭','Cuihu east court']]){
    const p=places.search(zh)[0];
    assert.equal(places.search(en)[0],p);
    const start=ridePoint(world.mapRoads,p.x,p.z,p.r);
    assert.ok(Math.hypot(start.x-p.x,start.z-p.z)<.001);
    if(zh==='棕榈步道')assert.ok(Math.cos(start.h)<-.99);
  }
});
