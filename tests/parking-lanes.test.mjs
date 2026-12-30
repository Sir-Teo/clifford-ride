import test from 'node:test';
import assert from 'node:assert/strict';
import {parkingLane,spurBay} from '../parking-lanes.js';
import {parkedAvoidance,spatialHash} from '../navigation.js';

test('only surveyed two-way rows change the lane target',()=>{
  for(const [r,d] of [[{i:622,one:true},527],[{i:622},undefined],[{i:999},527]])
    assert.equal(parkingLane(r,d,1,true,1.7),1.7);
});

test('the far coach moves first and returns last as the row ends',()=>{
  const lane=(d,dir)=>parkingLane({i:622,w:7.6},d,dir,true,1.748);
  assert.ok(lane(19,-1)>1.748);
  assert.equal(lane(19,1),1.748);
  assert.ok(lane(784,-1)>1.748);
  assert.equal(lane(784,1),1.748);
  for(let d=0;d<800;d+=.25){
    assert.ok(lane(d,1)+lane(d,-1)>2.5);
    for(const dir of [-1,1])assert.ok(Math.abs(lane(d,dir)-lane(d+.25,dir))<.05);
  }
});

test('a clear nose-in bay does not deflect a coach while a parallel car still does',()=>{
  const grid=spatialHash(8),t={x:5.1,z:0,k:4,s:Math.PI/2};
  grid.put(-2,-2,8,2,t);
  const dodge=parkedAvoidance(grid,x=>x);
  assert.deepEqual(dodge(0,0,0,1,0,0,2.4),[0,0]);
  t.x=2;t.s=0;
  assert.ok(dodge(0,0,0,1,0,0,2.4)[0]<-.39);
});

test('the Hongfu replacement is local and idempotent',()=>{
  const car={x:797,z:-614.5,s:2.26};
  spurBay(car);
  const moved={...car};
  assert.equal(moved.x,838.03);
  spurBay(car);
  assert.deepEqual(car,moved);
});
