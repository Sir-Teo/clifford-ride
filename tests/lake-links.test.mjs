import test from 'node:test';
import assert from 'node:assert/strict';
import raw from '../data/map.json' with {type:'json'};
import {restoreMap} from '../map-snapshot.js';
import {catalogue} from '../explore-places.js';
import {ridePoint} from '../explore-position.js';
import {roadIndex,rideable} from '../navigation.js';
import {mapBike} from '../map-bike.js';
import {pierHeight,pierTop} from '../lake-pier.js';
import {galleryLift} from '../lake-gallery.js';
import {lookoutPoint,lookoutFloor} from '../lake-lookout.js';
import {shades} from '../lake-north.js';
import {tileShade,lakeShadeFoot} from '../lake-north-trail.js';
import {sandCourt} from '../lake-south.js';

const world=restoreMap(raw),{roads,mapRoads}=world;
const {nearRoad}=roadIndex(mapRoads),links=mapRoads.filter(r=>r.shore);
test('lake walks share the survey and stay outside the driving graph',()=>{
  for(const i of [713,718]){
    assert.ok(!rideable(roads[i]));
    const path=links.find(r=>r.p===roads[i].p);
    assert.equal(path.L,roads[i].L);
  }
  assert.equal(links.length,21);
  for(const r of links){
    assert.ok(r.foot&&rideable(r)&&!roads.includes(r));
    for(const p of [r.p,r.p.slice().reverse()]){
      const [x,z]=p[0],walker=mapBike(world,nearRoad,{x,z,h:0});
      assert.equal(ridePoint(mapRoads,x,z,r).r,r);
      for(const [X,Z] of p.slice(1)){
        const d=Math.hypot(X-walker.x,Z-walker.z);
        walker.step(d/1.8,1,0,Math.atan2(X-walker.x,walker.z-Z));
        assert.ok(Math.hypot(X-walker.x,Z-walker.z)<.001,[X,Z].join());
      }
    }
  }
});

test('both languages land on the named lake surface and preserve the jetty bookmark',()=>{
  const places=catalogue(world,raw.pins);
  const arrivals=new Map();
  for(const r of links.filter(r=>r.title)){
    for(const term of r.title)assert.equal(places.search(term)[0]?.r===r,true,term);
    const p=places.search(r.title[0])[0],{x,z}=ridePoint(mapRoads,p.x,p.z,r);
    arrivals.set(r.title[1],[x,z]);
  }
  assert.equal(arrivals.size,17);
  assert.ok(lookoutFloor(...arrivals.get('East bank pavilion')));
  assert.ok(sandCourt(...arrivals.get('Sand volleyball')));
  assert.ok(lakeShadeFoot(...arrivals.get('North shore shelter')));
  assert.ok(pierHeight(...arrivals.get('Boat slips'))<pierTop);
  assert.equal(pierHeight(...arrivals.get('Boat jetty')),pierTop);
  assert.equal(places.search('游船码头')[0].start,'#lakepier');
});

test('tapping north shore roofs starts on the walk clear of the columns',()=>{
  for(const [u,v] of shades){
    const {x,z,r}=ridePoint(mapRoads,u,v);
    assert.equal(r.title[0],'北岸观景台');
    for(const [a,b] of shades)assert.ok(Math.hypot(x-a,z-b)>1.03);
  }
  const [u,v]=tileShade,{x,z,r}=ridePoint(mapRoads,u,v);
  assert.equal(r.title[0],'北岸凉亭');
  assert.ok(Math.hypot(x-u,z-v)<.01);
});

test('the east roof selects the centre bay and the mapped walk follows the terrace',()=>{
  const [x,z]=lookoutPoint(0,0),start=ridePoint(mapRoads,x,z);
  assert.equal(start.r.title[0],'东岸观景亭');
  assert.ok(Math.hypot(start.x-x,start.z-z)<.01);
  const roof=raw.D.sitePlans.find(([k,p])=>k==='hipRoof'&&Math.hypot(p[0][0]-x,p[0][1]-z)<4);
  assert.equal(roof[1].length,8);
  for(const [u,v] of roof[1])assert.ok(Math.abs(Math.hypot(u-x,v-z)-3.62)<.008);
  for(const p of start.r.p.slice(1))assert.ok(lookoutFloor(...p));
});

test('both halves of the gallery roof select the clear aisle between the shops',()=>{
  for(const face of ['awningSun','awningShade']){
    const [,[[u,v],,[a,b]]]=raw.D.sitePlans.find(([kind])=>kind===face);
    const {x,z,r}=ridePoint(mapRoads,(u+a)/2,(v+b)/2);
    assert.equal(r.title[0],'南岸长廊');
    assert.ok(galleryLift(x,z)>0);
    assert.ok(Math.hypot(x-547.99,z-828.53)<.02);
  }
});
