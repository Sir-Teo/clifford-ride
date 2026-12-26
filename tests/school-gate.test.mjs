// Both sides of the drop-off loop must remain navigable after a map refresh.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {schoolGatehouses,clearSchoolRoofs} from '../landmarks.js';
import {cruiseRoad} from '../navigation.js';

const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
W.setData(data);
W.prepRoads();

test('the Clifford School gatehouses clear both arms of the drop-off loop',()=>{
  const {x,north,south,width,depth}=schoolGatehouses;
  const loop=W.roads.find(r=>cruiseRoad(r) && r.c===7 &&
    r.p.some(([X,Z])=>Math.abs(X-239.4)<.5 && Math.abs(Z+128.1)<.5) &&
    r.p.some(([X,Z])=>Math.abs(X-239.5)<.5 && Math.abs(Z+180.4)<.5));
  assert.ok(loop,'Check the school loop against the latest map');
  const step=.2;
  for(const z of [north,south]){
    let clearance=Infinity;
    for(let d=0;d<loop.len+step;d+=step){
      const [X,Z]=W.at(loop,d);
      const dx=Math.max(0,Math.abs(X-x)-width/2);
      const dz=Math.max(0,Math.abs(Z-z)-depth/2);
      clearance=Math.min(clearance,Math.hypot(dx,dz)-loop.w/2);
    }
    // Include the bike collision radius and the distance between samples.
    assert.ok(clearance>.6+step/2,'Booth at z='+z+' overlaps the lane');
  }
});

test('both gatehouse roofs remain free of trees and shrubs',()=>{
  const {x,north,south}=schoolGatehouses;
  const items=data.items.map(([X,Z,k])=>({x:X/10,z:Z/10,k}));
  const covered=t=>t.k<3 && Math.abs(t.x-x)<=3 &&
    Math.min(Math.abs(t.z-north),Math.abs(t.z-south))<=3.3;
  const oldPositions=items.map(t=>t.z);
  const count=items.filter(covered).length;
  clearSchoolRoofs(items);
  assert.equal(items.filter(covered).length,0);
  assert.equal(items.filter((t,i)=>t.z!==oldPositions[i]).length,count);
});
