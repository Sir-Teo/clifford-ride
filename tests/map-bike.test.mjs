import assert from 'node:assert/strict';
import test from 'node:test';
import raw from '../data/map.json' with {type:'json'};
import {mapBike} from '../map-bike.js';
import {restoreMap} from '../map-snapshot.js';
import {rideStart} from '../ride-starts.js';
import {roadIndex,rideable} from '../navigation.js';
import {catalogue} from '../explore-places.js';
import {ridePoint} from '../explore-position.js';

const world=restoreMap(raw),{nearRoad}=roadIndex(world.mapRoads);
test('the vector bike can start from every search result without a WebGL world',()=>{
  const places=catalogue(world,raw.pins);
  for(const p of places.all){
    const start=rideStart(p.start)||ridePoint(world.mapRoads,p.x,p.z,p.entrance||p.r);
    const bike=mapBike(world,nearRoad,start);
    assert(bike&&rideable(bike.road),p.en);
    bike.step(.08,0,0);
    assert.equal(bike.dist,0);
    assert.equal(bike.v,0);
    assert.ok(nearRoad(bike.x,bike.z,rideable).e<=.001,p.en);
  }
});
test('garden and lake start on the photographed walks, No. 2 on its road',()=>{
  for(const [hash,name] of [['#parkride','千色园'],['#brickride','千色园'],['#lakewalk','祈福湖'],['#turn18','绿怡花园十八街']]){
    const start=rideStart(hash),bike=mapBike(world,nearRoad,start);
    assert.deepEqual([bike.x,bike.z,bike.h,bike.road.n],[start.x,start.z,start.h,name]);
    for(let i=0;i<120;i++)bike.step(.05,1,0);
    assert.ok(bike.dist>3,hash);
    assert.ok(nearRoad(bike.x,bike.z,rideable).e<.001);
    for(let i=0;i<24;i++)bike.step(.05,-1,0);
    assert.equal(bike.v,0);
  }
});
test('a head-on kerb stops the rider, then an absolute drag can steer along it',()=>{
  const r={p:[[0,0],[80,0]],len:80,L:[0,80],w:6,c:5};
  const bike=mapBike({roads:[r],box:[-10,100,-20,20]},roadIndex([r]).nearRoad,{x:38,z:0,h:0});
  for(let i=0;i<120;i++)bike.step(.05,1,0);
  assert.equal(bike.v,0);
  assert.equal(bike.z,-3);
  for(let i=0;i<100;i++)bike.step(.05,1,0,Math.PI/2);
  assert.ok(bike.x>49&&bike.z>=-3&&bike.z<=3);
});

test('the two-dimensional ride from South Lake Road stops at the same twin sails railing as 3D',()=>{
  const b=mapBike(world,nearRoad,rideStart('#sailwalk'));
  for(let i=0;i<450;i++)b.step(.05,1,0);
  assert.equal(b.road.n,'双帆亭步道');
  assert.equal(b.x,384);
  assert.ok(Math.abs(b.z-799.845)<.001);
  assert.ok(Math.abs(b.dist-64.435)<.001);
  assert.equal(b.v,0);
});
