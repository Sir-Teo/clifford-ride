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
test('walking on the vector map can start from every search result without a WebGL world',()=>{
  const places=catalogue(world,raw.pins);
  for(const p of places.all){
    const start=rideStart(p.start)||ridePoint(world.mapRoads,p.x,p.z,p.entrance||p.r);
    const walker=mapBike(world,nearRoad,start);
    assert(walker&&rideable(walker.road),p.en);
    walker.step(.08,0,0);
    assert.equal(walker.dist,0);
    assert.equal(walker.v,0);
    assert.ok(nearRoad(walker.x,walker.z,rideable).e<=.001,p.en);
  }
});
test('garden and lake start on the photographed walks, No. 2 on its road',()=>{
  for(const [hash,name] of [['#parkride','千色园'],['#brickride','千色园'],['#lakewalk','祈福湖'],['#turn18','绿怡花园十八街']]){
    const start=rideStart(hash),walker=mapBike(world,nearRoad,start);
    assert.deepEqual([walker.x,walker.z,walker.h,walker.road.n],[start.x,start.z,start.h,name]);
    for(let i=0;i<120;i++)walker.step(.05,1,0);
    assert.ok(walker.dist>3,hash);
    assert.ok(nearRoad(walker.x,walker.z,rideable).e<.001);
    walker.step(.05,0,0);
    assert.equal(walker.v,0);
  }
});
test('a head-on kerb stops a walker, then dragging parallel follows it',()=>{
  const r={p:[[0,0],[80,0]],len:80,L:[0,80],w:6,c:5};
  const walker=mapBike({roads:[r],box:[-10,100,-20,20]},roadIndex([r]).nearRoad,{x:38,z:0,h:0});
  for(let i=0;i<120;i++)walker.step(.05,1,0);
  assert.equal(walker.v,0);
  assert.equal(walker.z,-3);
  for(let i=0;i<100;i++)walker.step(.05,1,0,Math.PI/2);
  assert.ok(Math.abs(walker.x-47)<.0001&&walker.z>=-3&&walker.z<=3);
});

test('the two-dimensional walk from South Lake Road stops at the same twin sails railing as 3D',()=>{
  const b=mapBike(world,nearRoad,rideStart('#sailwalk'));
  for(let i=0;i<750;i++)b.step(.05,1,0);
  assert.equal(b.road.n,'双帆亭步道');
  assert.equal(b.x,384);
  assert.ok(Math.abs(b.z-799.845)<.001);
  assert.ok(Math.abs(b.dist-64.435)<.001);
  assert.equal(b.v,0);
});

test('walking, running and diagonal motion use constant speeds and stop on release',()=>{
  const r={p:[[0,0],[80,0]],len:80,L:[0,80],w:12,c:5};
  const walker=mapBike({roads:[r],box:[-10,100,-20,20]},roadIndex([r]).nearRoad,{x:32,z:0,h:0});
  const close=(a,b)=>assert.ok(Math.abs(a-b)<.00001,[a,b].join());
  for(let i=0;i<20;i++)walker.step(.05,0,1);
  close(walker.x,33.8);close(walker.z,0);close(walker.v,1.8);
  for(let i=0;i<20;i++)walker.step(.05,-1,-1,0,true);
  close(walker.x,33.8-4.2/Math.SQRT2);
  close(walker.z,4.2/Math.SQRT2);
  close(walker.v,4.2);close(walker.dist,6);
  walker.step(.08,0,0);
  assert.equal(walker.v,0);close(walker.dist,6);
});
