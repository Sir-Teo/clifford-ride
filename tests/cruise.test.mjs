import test from 'node:test';
import assert from 'node:assert/strict';
import {blocksNarrowLane,narrowLaneTarget,spatialHash} from '../navigation.js';

test('a parking space clear of one arm can obstruct the next arm of the hospital bend',()=>{
  const roads=spatialHash(24);
  const a=[-198.8,-739.5],b=[-280.1,-739.1],c=[-280.3,-770.3];
  const road={c:7,w:5.5,len:143.7};
  roads.put(-300,-780,-190,-730,[a,b,road]);
  assert.equal(blocksNarrowLane(-279.3,-742,roads),false);
  roads.put(-300,-780,-190,-730,[b,c,road]);
  assert.equal(blocksNarrowLane(-279.3,-742,roads),true);
  assert.equal(blocksNarrowLane(-277.2,-749.1,roads),false);
});

function parking(...cars) {
  const things=spatialHash(8);
  for(const [x,z,s] of cars)things.put(x-1.5,z-1.5,x+1.5,z+1.5,{x,z,s,k:4});
  return things;
}

test('an angled car across an index cell boundary leaves a safe riding target',()=>{
  // Ride north along x=7.5, with a car parked 3 m to the right.
  const x=7.5,z=4,heading=Math.PI/3;
  const things=parking([x+3,z,heading]);
  assert.equal(things.get(x,z).length,0);
  const [X,Z]=narrowLaneTarget(x,z,0,-1,1.1,5.5,things);
  const carEdge=x+3-2.6*Math.sin(heading)-1.2*Math.cos(heading);
  assert.ok(carEdge-X>=.45-1e-8);
  assert.ok(X>=x-2.75+.6);
  assert.equal(Z,z);
});

test('a parked car behind the turn does not displace an open lane',()=>{
  const [X,Z]=narrowLaneTarget(0,0,1,0,.92,4.6,parking([-7,2,0]));
  assert.equal(X,0);
  assert.equal(Z,.92);
});

test('opposing rows leave the target on the road, independent of insertion order',()=>{
  const rows=[[0,2.8,0],[0,-2.8,Math.PI]];
  for(const cars of [rows,[...rows].reverse()]){
    const [X,Z]=narrowLaneTarget(0,0,1,0,1.1,5.5,parking(...cars));
    assert.equal(X,0);
    assert.ok(Math.abs(Z)<1e-8);
  }
});
