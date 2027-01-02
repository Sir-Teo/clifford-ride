import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import * as B from '../lake-bend-plan.js';
import {parkingLane} from '../parking-lanes.js';

W.setData(data);
W.prepRoads();
const {ground,roads}=W,ring=roads[620];
const lakeX=(z,d)=>B.centreAt(z)-B.half-d;
// Both lanes of the bend and the straight, as the traffic drives them.
const lanes=[];
for(let d=188;d<350;d++){
  const [x,z,tx,tz]=W.at(ring,d);
  for(const dir of [-1,1]){const o=parkingLane(ring,d,dir,false,2.2)*dir;lanes.push([x-tz*o,z+tx*o])}
}

test('both lanes run between the two kerbs and past every parked car',()=>{
  assert.ok(lanes.length>300);
  for(const [x,z] of lanes){
    assert.ok(B.westOf(x,z)<-.95&&B.eastOf(x,z)<-.95,`${x},${z} meets a kerb`);
    assert.ok(B.bendLift(ground,x,z)<=.151);
    for(const [a,b,s] of B.cars){
      const u=Math.cos(s),v=-Math.sin(s),dx=x-a,dz=z-b;
      assert.ok(Math.abs(dx*u+dz*v)>2.5||Math.abs(-dx*v+dz*u)>1.84,`${x},${z} meets ${a},${b}`);
    }
  }
});
test('parked cars stand on the carriageway or in the recess, clear of each other',()=>{
  for(const [i,[x,z,s]] of B.cars.entries()){
    for(const e of [-2.1,0,2.1]){
      const X=x+e*Math.cos(s),Z=z-e*Math.sin(s);
      assert.ok(B.westOf(X,Z)<-.6&&B.eastOf(X,Z)<-.3||B.inBay(X,Z),`${X},${Z} leaves the road`);
    }
    for(const [a,b] of B.cars.slice(i+1))assert.ok(Math.hypot(a-x,b-z)>2.5,`${x},${z} and ${a},${b}`);
  }
});
test('trees and lamps stand behind the kerbs and leave the paths open',()=>{
  const list=[...B.lakeTrees,...B.lamps].map(([z,d])=>[lakeX(z,d),z]);
  for(const [i,[x,z]] of list.entries()){
    assert.ok(B.westOf(x,z)>.35,`${x},${z}`);
    assert.ok(!B.openings.some(([a,h,l])=>Math.abs(z-a)<h+.25&&B.westOf(x,z)<l),`${z} blocks a path`);
    for(const [a,b] of list.slice(i+1))assert.ok(Math.hypot(a-x,b-z)>.65,`${x},${z} and ${a},${b}`);
  }
  for(const [x,z] of B.bankTrees){
    assert.ok(B.eastOf(x,z)>.35||x>eastEdge(z),`${x},${z} ${B.eastOf(x,z)}`);
    assert.ok(!B.flights.some(f=>x<B.yard.x0&&Math.abs(z-f.z)<f.w+.3),`${z} blocks a stair`);
    assert.ok(!(x>B.yard.x0+.2&&x<B.yard.x1&&z>B.yard.z0&&z<B.yard.z1));
  }
});
const eastEdge=z=>B.eastX(z)+.4;
test('the yard is level and both stairs climb to it in small steps',()=>{
  const h=(x,z)=>ground(x,z)+B.bendLift(ground,x,z),y=B.yardY(ground);
  for(let x=B.yard.x0+.2;x<B.yard.x1-.2;x+=.8)for(let z=B.yard.z0+.2;z<B.yard.z1;z+=.9)assert.ok(Math.abs(h(x,z)-y)<.32,`${x},${z} ${h(x,z)-y}`);
  for(const {z} of B.flights){
    let last=ground(B.eastX(z)-.2,z)+.165;
    for(let x=B.eastX(z)+.05;x<B.yard.x0+.5;x+=.2){assert.ok(Math.abs(h(x,z)-last)<.3,`${x},${z} ${h(x,z)-last}`);last=h(x,z)}
  }
});
test('the service building and the paths are clear of cars and trees',()=>{
  const {x,z,w,d}=B.building;
  for(const [a,b] of [...B.bankTrees,...B.cars])assert.ok(Math.abs(a-x)>w/2+.3||Math.abs(b-z)>d/2+.3,`${a},${b}`);
  for(const [a,,l] of B.openings){
    let last=ground(lakeX(a,-.2),a)+.165;
    for(let e=.1;e<l;e+=.3){const X=lakeX(a,e),y=ground(X,a)+B.bendLift(ground,X,a);assert.ok(Math.abs(y-last)<.25);last=y}
  }
});
