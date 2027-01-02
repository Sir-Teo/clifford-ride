import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import * as P from '../lake-drive-plan.js';
import {parkingLane} from '../parking-lanes.js';
import {zebraCrossings} from '../tactile.js';

W.setData(data);
W.prepRoads();
const {ground,roads}=W,ring=roads[620];
// x positions of the north leg that lie on its straight part.
const stations=(a,b,step)=>Array.from({length:Math.floor((b-a)/step)+1},(_,i)=>a+i*step);

test('the plan recognises the surveyed roads and only those',()=>{
  for(const i of [620,621,192,9])assert.ok(roads[i].lakeDrive);
  assert.equal(roads.filter(r=>r.lakeDrive).length,4);
  assert.equal(P.planDrive(roads.map(r=>({...r,w:7}))),false);
});
test('two lanes stay open between the kerbs, the island and every parked car',()=>{
  const lanes=[];
  for(let d=0;d<ring.len;d+=1){
    const [x,z,tx,tz]=W.at(ring,d);
    if(x<244||x>528||z>378)continue;
    for(const dir of [-1,1]){
      const o=parkingLane(ring,d,dir,false,2.2)*dir;
      lanes.push([x-tz*o,z+tx*o]);
    }
  }
  assert.ok(lanes.length>400);
  const cars=P.cars.map(([x,o])=>[x,P.centre(x)+o]);
  for(const [x,z] of lanes){
    assert.ok(z-.92>P.northKerb(x)&&z+.92<P.southKerb(x)-.1,`${x} ${z}`);
    if(x>252)for(const [a,b] of cars)assert.ok(Math.abs(a-x)>2.5||Math.abs(b-z)>1.84,`${x},${z} meets ${a},${b}`);
    assert.ok(!P.inIsland(x,z,1));
  }
  // 环湖西路 passes on the other side of the island.
  for(let z=376;z<402;z++)for(const x of [235.8,240.2])assert.ok(!P.inIsland(x,z,1)&&x<P.corner[0][0]-1);
  for(const x of stations(252,528,2))for(const z of [P.northKerb(x)+.3,P.centre(x),P.southKerb(x)-.3])
    assert.ok(P.driveLift(ground,x,z)<=.151,`${x},${z} is a step in the road`);
});
test('no car overlaps its neighbours or a speed table',()=>{
  const cars=P.cars.map(([x,o])=>[x,o]);
  for(const [i,[x,o]] of cars.entries()){
    for(const [a,b] of cars.slice(i+1))assert.ok(Math.abs(a-x)>4.9||Math.abs(b-o)>2);
    for(const t of [269.26,389.26,473.26])assert.ok(Math.abs(x-t)>2.5,`${x} on ${t}`);
  }
  for(const [i,[,x]] of P.row.entries())if(i)assert.ok(x-P.row[i-1][1]>2.2);
});
test('trees and lamps keep clear of the kerb, the walk, the openings and each other',()=>{
  const posts=[...P.trees,...P.lamps];
  for(const [i,[x,z]] of posts.entries()){
    const k=P.southKerb(x);
    assert.ok(k===undefined||z>k+.35,`${x},${z} overhangs the kerb`);
    assert.ok(!P.walkAt(x,z,.2),`${x},${z} blocks the walk`);
    assert.ok(!P.inOpening(x,z,.1),`${x},${z} blocks an opening`);
    for(const [a,b] of posts.slice(i+1))assert.ok(Math.hypot(a-x,b-z)>.65,`${x},${z} and ${a},${b}`);
  }
  for(const [x,z] of P.banyans)assert.ok(x<P.mouth.west-.5||x>P.mouth.east+.5,`${x},${z}`);
});
test('the walk in the park is continuous, with steps a person can take',()=>{
  const h=(x,z)=>ground(x,z)+P.driveLift(ground,x,z);
  for(let i=1;i<P.walk.length;i++){
    const [a,b]=P.walk[i-1],[c,d]=P.walk[i],n=Math.ceil(Math.hypot(c-a,d-b)/.4);
    let last;
    for(let k=0;k<=n;k++){
      const x=a+(c-a)*k/n,z=b+(d-b)*k/n,y=h(x,z);
      assert.ok(P.walkAt(x,z));
      if(last!==undefined)assert.ok(Math.abs(y-last)<.22,`${x},${z} ${y-last}`);
      last=y;
    }
  }
  for(const [x] of P.openings){
    let z=P.southKerb(x)+.1;
    while(!P.walkAt(x,z)){assert.ok(z<P.southKerb(x)+6,`${x} does not reach the walk`);z+=.1}
  }
});
test('the gardens stand above the road and meet the back street',()=>{
  for(const s of W.D.equ.sites.filter(s=>s.lake)){
    assert.equal(s.floors,6);
    assert.ok(s.p.every(([x,z])=>P.terrace(ground,x,z)!==undefined),`${s.x} overhangs its garden`);
    assert.ok(Math.abs(s.base-P.terrace(ground,s.x,s.z)-.16)<.01);
  }
  for(const [i,[a,b]] of P.gardens.entries()){
    const y=P.gardenLevel(ground,i),m=(a+b)/2;
    assert.ok(y-ground(m,P.wallZ)>3.6&&y-ground(m,P.wallZ)<4.6);
    assert.ok(Math.abs(P.terrace(ground,m,P.back)-ground(m,P.back))<.1);
  }
  // Nothing changes outside the gardens.
  const garden=P.raised(ground);
  for(const [x,z] of [[420,350],[300,330],[300,364.5],[560,350],[240,350]])assert.equal(garden(x,z),ground(x,z));
});
test('the stairs by 福荫路 climb evenly to the garden path',()=>{
  const s=P.steps,h=z=>ground(s.x,z)+P.driveLift(ground,s.x,z);
  for(let z=s.a+.9;z>s.end-1;z-=.05)assert.ok(Math.abs(h(z)-h(z-.05))<.26,`${z} ${h(z)-h(z-.05)}`);
});
test('no zebra lies across the roundabout or the mouth of 福荫路',()=>{
  const crossings=zebraCrossings(roads);
  for(const i of [620,621,192,9])for(const d of crossings.get(roads[i])??[]){
    const [x,z]=W.at(roads[i],d);
    assert.ok(z<330||z>402||x>430,`${i} ${x},${z}`);
  }
  assert.ok(crossings.get(ring).length>=2);
});
