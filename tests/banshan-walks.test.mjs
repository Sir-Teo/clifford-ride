import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {banshanWalks,banshanLift,makeBanshanGarden} from '../banshan-garden.js';
import {ridePoint} from '../explore-position.js';
import {roadIndex,seg} from '../navigation.js';

W.setData(data);
W.prepRoads();
const walks=banshanWalks(),estate=W.pts(data.estate[0]);
const {nearRoad}=roadIndex(W.roads);
const walls=[],posts=[],mesh=new W.Buf();
makeBanshanGarden({...W,walls,buf:()=>mesh,box(){},cyl(){},sign(){},solid:(...q)=>posts.push(q)});
for(const r of walks){
  r.L=[0];
  for(const [i,[x,z]] of r.p.slice(1).entries())
    r.L.push(r.L[i]+Math.hypot(x-r.p[i][0],z-r.p[i][1]));
  r.len=r.L.at(-1);
}

test('the garden links join both kerbs in a single network without entering vehicle routing',()=>{
  const connected=new Set();
  const streets=new Set();
  for(const r of walks){
    assert.ok(r.banshan&&r.foot&&r.c===8&&!r.n&&r.len>15);
    assert.ok(!W.roads.includes(r));
    for(const p of r.p){
      const road=nearRoad(...p);
      if(road&&road.e<r.w/2){
        connected.add(r);
        streets.add(road.r.n);
      }
    }
  }
  assert.deepEqual(streets,new Set(['福宁路','祈福天湖一街']));
  // Interior junctions do not have to split a continuous paving run.
  const meets=(p,q)=>p.some(([x,z])=>q.slice(1).some((b,i)=>seg(x,z,q[i],b)[0]<.01));
  for(const r of connected)for(const q of walks)
    if(meets(r.p,q.p)||meets(q.p,r.p))connected.add(q);
  assert.equal(connected.size,walks.length);
});

test('garden starts follow the modelled surface and clear planting rims, rails and shelter posts',()=>{
  for(const r of walks)for(let d=0;d<r.len+.2;d+=.2){
    const [x,z]=W.at(r,d);
    assert.ok(W.inside(estate,x,z)&&banshanLift(x,z,W.ground)>.05);
    for(const [a,b,c,e] of walls)assert.ok(seg(x,z,[a,b],[c,e])[0]>r.w/2);
    for(const [a,b,w,h] of posts)assert.ok(Math.abs(x-a)>(w+r.w)/2||Math.abs(z-b)>(h+r.w)/2);
    const p=ridePoint(walks,x,z,r);
    assert.equal(p.r,r);
    assert.ok(Math.hypot(p.x-x,p.z-z)<=4.001);
  }
});

test('all three entrances have a garden start closer than the nearest street',()=>{
  const roads=W.roads.concat(walks);
  for(const [x,z] of [[1116.1,369.3],[1183.31,280.21],[1228.3,337.15]]){
    const p=ridePoint(roads,x,z);
    assert.ok(p.r.banshan&&Math.hypot(p.x-x,p.z-z)<4.001);
  }
});
