import test from 'node:test';
import assert from 'node:assert/strict';
import survey from '../data/world.json' with {type:'json'};
import {obstructedParking} from '../parking-clearance.js';

test('rotated body overlaps a post across a spatial cell boundary, bushes are allowed',()=>{
  const row=[[56,-62,4,157],[79,-62,0,100],[0,0,4,0],[0,23,2,100],[15,0,3,0],
    [-93,200,4,0],[-93,224,3,0],[16,50,4,0],[27,75,1,60]];
  const blocked=obstructedParking(row);
  assert.ok(blocked(56,-62));
  assert.ok(blocked(-93,200));
  assert.ok(!blocked(0,0));
  assert.ok(!blocked(16,50));
  assert.ok(!blocked(79,-62));
});

test('the Yuxian approach keeps its street tree and the adjacent clear parking space',()=>{
  const blocked=obstructedParking(survey.items);
  assert.ok(blocked(9528,1348));
  assert.ok(!blocked(9583,1347));
  for(const [x,z] of survey.bays.filter(([x,z])=>blocked(x,z))){
    assert.ok(survey.items.some(([u,v,k])=>u===x&&v===z&&k===4));
  }
});
