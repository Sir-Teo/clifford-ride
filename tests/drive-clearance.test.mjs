import test from 'node:test';
import assert from 'node:assert/strict';
import {driveClearance,indexWall} from '../drive-clearance.js';
import {carAccess,indexCar,parkedContact} from '../car-access.js';
import {segmentDistance,spatialHash} from '../navigation.js';

function fixture(lines=[],items=[]){
  const walls=spatialHash(12),things=spatialHash(8);
  for(const w of lines)indexWall(walls,w);
  for(const t of items){
    if(t.k===4)indexCar(things,t);
    else things.put(t.x-1.5,t.z-1.5,t.x+1.5,t.z+1.5,t);
  }
  return {...driveClearance(walls,things),things};
}

test('three cached probes match an unindexed scan through mixed wall and parking cells',()=>{
  const walls=[[-26,-3,2,3],[3,6,3,-7],[-5,1,-5,1],[22,-2,15,7]];
  const items=[{k:0,x:-16,z:3},{k:1,x:6,z:4},{k:3,x:8.2,z:-1.1},{k:5,x:17,z:1},
    {k:4,x:-8.1,z:3.2,s:-.71},{k:4,x:11.8,z:-2,s:1.17,halfLength:3.434}];
  const {clear}=fixture(walls,items);
  const segments=walls.map(([x,z,u,v])=>[[x,z],[u,v]]);
  // Use every obstacle, including those outside the selected buckets.
  function reference(x,z,r){
    for(const [a,b] of segments)if(segmentDistance(x,z,a,b)<r)return false;
    for(const t of items){
      const u=x-t.x,v=z-t.z;
      if(t.k===4?parkedContact(t,u,v,r):Math.hypot(u,v)<r+(t.k===3?.106:.19))return false;
    }
    return true;
  }
  for(let i=0;i<=1600;i++)for(let j=0;j<3;j++){
    const x=-24+i*.03+j*.383,z=4.5*Math.sin(.014*i+j);
    const r=[.91,1.155,.953,.285,1.03][(i+j)%5];
    assert.equal(clear(x,z,r,j),reference(x,z,r),[x,z,r,j].join());
  }
});

test('a wall across a 12 m boundary still blocks the widest probe',()=>{
  for(const edge of [-192,-12,0,12,192])for(const s of [-1,1]){
    const x=edge+s*1.08;
    const {clear}=fixture([[x,4,x,-4],[edge-s*4,0,edge-s*4,0]]);
    assert.ok(clear(edge-s*.1,0,1.155,1));
    assert.ok(clear(edge-s*.01,0,.91,1));
    assert.equal(clear(edge-s*.01,0,1.155,1),false);
    assert.ok(clear(edge-s*.1,0,1.155,1));
  }
});

test('strict tangencies and radius changes hold for points, bumpers and endpoints',()=>{
  for(const [scene,x,z,r] of [
    [fixture([[0,-1,0,1]]),.5,0,.5],
    [fixture([[0,0,0,0]]),.375,.5,.625],
    [fixture([],[{k:3,x:0,z:0}]),.91+.106,0,.91],
    [fixture([],[{k:0,x:0,z:0}]),1.155+.19,0,1.155],
    [fixture([],[{k:4,x:0,z:0,s:0,halfLength:2.2}]),.94+.375,2.5,.625]
  ]){
    assert.ok(scene.clear(x,z,r-.1,0));
    assert.ok(scene.clear(x,z,r,0));
    assert.equal(scene.clear(x,z,r+1e-9,0),false);
    assert.ok(scene.clear(x,z,r-1e-9,0));
  }
});

test('moving to a different 8 m cell invalidates a clear spot beside a long parked car',()=>{
  const {clear,things}=fixture([],[{k:3,x:-6,z:3.7},
    {k:4,x:12.31,z:0,s:Math.PI/2,halfLength:11.2}]);
  // A distant lamp gives the first cell a large cached gap. The near end
  // of the car in the next cell must supersede it immediately.
  assert.deepEqual(things.get(-.51,0).map(t=>t.k),[3]);
  assert.ok(clear(-.51,0,1.155,2));
  for(const x of [.3,7.99,8,15.99,16,23.99,24.1])assert.equal(clear(x,0,1.155,2),false);
  assert.ok(clear(24.48,0,1.155,2));
});

test('an insertion into a materialised bucket invalidates its previous gap',()=>{
  const {clear,things}=fixture([],[{k:5,x:6,z:6}]);
  assert.ok(clear(2,2,.91,1));
  indexCar(things,{k:4,x:1,z:1,s:.62});
  assert.equal(clear(2,2,.91,1),false);
});

test('taking and returning a car at a new position resets all probes even at unchanged bucket size',()=>{
  const {clear,reset,things}=fixture();
  let refreshes=0;
  const access=carAccess({things,traffic:[],refresh(){refreshes++;reset()},reachable:()=>true});
  const pose={x:6,y:0,z:4,h:Math.PI,pitch:0,bank:0};
  const spec=access.starter();
  access.leave(pose,spec,2.4);
  const bucket=things.get(2,4);
  for(let i=0;i<3;i++)assert.ok(clear(2,4,.91,i));
  const target=access.nearby({x:6,z:4,h:0});
  assert.equal(access.take(target),spec);
  access.leave({...pose,x:2},spec,2.4);
  assert.equal(refreshes,3);
  assert.equal(things.get(2,4),bucket);
  assert.equal(bucket.length,1);
  for(let i=0;i<3;i++)assert.equal(clear(2,4,.91,i),false);
  assert.ok(clear(6,4,.91,0));
});
