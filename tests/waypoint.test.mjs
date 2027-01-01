import test from 'node:test';
import assert from 'node:assert/strict';
import {onCourse,waypoints} from '../waypoint.js';
import {roadIndex} from '../navigation.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};

test('progress along a course is measured from the nearest leg',()=>{
  const p=[[0,0],[100,0],[100,50]];
  assert.deepEqual(onCourse(p,40,3),{gap:3,along:40,length:150});
  assert.deepEqual(onCourse(p,104,20),{gap:4,along:120,length:150});
});
test('a destination counts down, replans after a wrong turn and ends on arrival',()=>{
  let plans=0;
  const w=waypoints({plan(a,b){plans++;return {course:[[a.x,a.z],[b.x,a.z]]}}});
  w.set({x:200,z:30},{x:0,z:0});
  assert.equal(plans,1);assert.equal(w.left,230);
  w.update(.6,{x:100,z:0});assert.equal(w.left,130);
  w.update(.1,{x:150,z:0});assert.equal(w.left,130,'no more than twice a second');
  w.update(.6,{x:100,z:90});assert.equal(plans,2);
  w.update(5,{x:198,z:25});assert.equal(w.goal,null);
});
test('arrival is reported once and a missing route falls back to the distance',()=>{
  const w=waypoints({plan(){throw Error('no way')}});
  w.set({x:30,z:40},{x:0,z:0});
  assert.equal(w.course,null);assert.equal(w.left,50);
  assert.equal(w.update(.6,{x:28,z:38}),'arrived');
  assert.equal(w.update(.6,{x:28,z:38}),undefined);
});
test('the real streets give a route from the school to the lake',()=>{
  W.setData(data);W.prepRoads();
  const {nearRoad,landing}=roadIndex(W.roads);
  const w=waypoints({roads:W.roads,nearRoad,landing}),from={x:239.5,z:-298},to={x:384,z:864};
  w.set(to,from);
  const straight=Math.hypot(to.x-from.x,to.z-from.z);
  assert.ok(w.course.length>4);
  assert.ok(w.left>=straight*.98&&w.left<straight*2.2,w.left+' '+straight);
});
