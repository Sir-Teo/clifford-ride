import test from 'node:test';
import assert from 'node:assert/strict';
import raw from '../data/map.json' with {type:'json'};
import {luyiWalks} from '../luyi-paths.js';
import {restoreMap} from '../map-snapshot.js';
import {roadIndex,rideable} from '../navigation.js';
import {mapBike} from '../map-bike.js';
import {ridePoint} from '../explore-position.js';
import {catalogue,walkTitle} from '../explore-places.js';

const world=restoreMap(raw),paths=world.mapRoads.filter(r=>r.luyi);
const {nearRoad}=roadIndex(world.mapRoads);
test('the 3D landing checks use exactly the published garden lines and stop positions',()=>{
  const live=luyiWalks({luyiNine:true});
  const published=paths.map(({L,len,...line})=>line);
  assert.deepEqual(JSON.parse(JSON.stringify(live)),published);
  assert.deepEqual(luyiWalks({}),[]);
});

test('all fitted garden rows have a separate approach for every matched pair of posts',()=>{
  const gates=paths.filter(r=>r.one),posts=raw.D.sitePlans.find(([kind])=>kind==='jambs')[1];
  assert.equal(posts.length,644);
  assert.equal(gates.length,322);
  const remaining=new Set(gates);
  for(let i=0;i<posts.length;i+=2){
    const [a,z]=posts[i],[b,Z]=posts[i+1],x=(a+b)/2;
    assert.equal(z,Z);
    const r=gates.find(({p:[[X,u],[,v]]})=>Math.abs(X-x)<(X===-71.88||X===87.54?.3:.1)&&Math.abs(v-z)<2.2&&Math.sign(z-u)===Math.sign(v-u));
    assert.ok(remaining.delete(r),[x,z].join());
    assert.ok(walkTitle(r)?.every(Boolean));
    const start=ridePoint(paths,...r.p[1],r);
    assert.ok(Math.cos(start.h)*(r.p[1][1]-r.p[0][1])<0);
  }
  const lanterns=raw.D.sitePlans.filter(([k])=>k==='lantern');
  assert.equal(lanterns.length,2);
  for(const [,p] of lanterns)assert.ok(p.every(([x,z])=>x>73&&x<78&&z> -209&&z< -207));
});

test('all entrances and both sides of the lawn connect to the map without changing the driving graph',()=>{
  assert.equal(paths.length,325);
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
  assert.equal(stops.length,12);
  for(const r of stops)for(const label of r.title){
    const place=places.search(label)[0];
    assert.ok(place.r===r,label);
    const {x,z}=ridePoint(world.mapRoads,place.x,place.z,r);
    assert.ok(nearRoad(x,z,rideable).r===r,label);
  }
});
