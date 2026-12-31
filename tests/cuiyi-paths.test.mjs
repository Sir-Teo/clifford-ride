import test from 'node:test';
import assert from 'node:assert/strict';
import raw from '../data/map.json' with {type:'json'};
import {restoreMap} from '../map-snapshot.js';
import {roadIndex,rideable} from '../navigation.js';
import {mapBike} from '../map-bike.js';
import {ridePoint} from '../explore-position.js';
import {catalogue,walkTitle} from '../explore-places.js';

const world=restoreMap(raw),paths=world.mapRoads.filter(r=>r.cuiyi);
const {nearRoad}=roadIndex(world.mapRoads);
test('paired Cuiyi gate symbols follow the entrances, leaving the three open stairs free',()=>{
  const gates=paths.filter(r=>r.one),posts=raw.D.sitePlans.filter(([kind])=>kind==='jambs').at(-1)[1];
  assert.equal(posts.length,144);
  assert.equal(gates.length,75);
  const remaining=new Set(gates);
  for(let i=0;i<posts.length;i+=2){
    const [a,z]=posts[i],[b,Z]=posts[i+1],x=(a+b)/2;
    assert.equal(z,Z);
    const r=gates.find(({p:[,[X,v]]})=>Math.abs(X-x)<.01&&Math.abs(v-z)<.5);
    assert.ok(remaining.delete(r),[x,z].join());
    assert.ok(walkTitle(r)?.every(Boolean));
    const start=ridePoint(paths,...r.p[1],r);
    assert.ok(Math.cos(start.h)*(r.p[1][1]-r.p[0][1])<0);
  }
  assert.deepEqual([...remaining].map(r=>r.p[0][0]),[-98,-73.35,-45.5]);
});

test('all five pedestrian crossings of Cuiyi retain the surveyed junctions',()=>{
  for(let i=575;i<=579;i++){
    const r=world.roads[i],walk=paths.find(w=>w.cuiyi===i);
    assert.equal(r.c,9);
    assert.deepEqual(walk.p[0],r.p[0]);
    assert.deepEqual(walk.p.at(-1),r.p.at(-1));
    assert.equal(walk.p.length,r.p.length+(i===576?2:0));
  }
});

test('all entrances and walks connect to the map without changing the driving graph',()=>{
  assert.equal(paths.length,84);
  for(const r of paths){
    assert.ok(r.foot&&rideable(r)&&!world.roads.includes(r));
    for(const p of [r.p,r.p.slice().reverse()]){
      const [x,z]=p[0],walker=mapBike(world,nearRoad,{x,z,h:0});
      assert.equal(ridePoint(world.mapRoads,x,z,r).r,r);
      for(const [X,Z] of p.slice(1)){
        const d=Math.hypot(X-walker.x,Z-walker.z);
        walker.step(d/1.8,1,0,Math.atan2(X-walker.x,walker.z-Z));
        assert.ok(Math.hypot(X-walker.x,Z-walker.z)<.001,[X,Z].join());
      }
    }
  }
});

test('named stops are searchable in both languages and start clear of the main road',()=>{
  const places=catalogue(world,raw.pins);
  const stops=paths.filter(r=>r.title);
  assert.equal(stops.length,16);
  for(const r of stops)for(const label of r.title){
    const place=places.search(label)[0];
    assert.ok(place.r===r,label);
    const {x,z}=ridePoint(world.mapRoads,place.x,place.z,r);
    assert.ok(nearRoad(x,z,rideable).r===r,label);
  }
});
