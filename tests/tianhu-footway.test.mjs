import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import d from '../data/world.json' with {type:'json'};
import {insideWalk,insidePoint} from '../tianhu-footway.js';

W.setData(d);
W.prepRoads();
const road=W.roads[687],boundary=W.pts(d.estate[0]);

test('Tianhu pavement only applies to the matching survey',()=>{
  assert.equal(insideWalk(undefined),undefined);
  assert.equal(insideWalk({...road,p:road.p.slice(1)}),undefined);
  assert.equal(insideWalk(W.roads[4]),undefined);
});

test('inner pavement stays continuous inside Clifford across every bend',()=>{
  const knots=insideWalk(road);
  assert.equal(knots.length,29);
  let prev=insidePoint(knots,0,1),distance=0;
  for(let i=1;i<=4580;i++){
    const [x,z,u,v]=insidePoint(knots,i/10,1);
    assert(W.inside(boundary,x,z),String(i/10));
    assert(Math.abs(Math.hypot(u,v)-1)<1e-8);
    const step=Math.hypot(x-prev[0],z-prev[1]);
    assert(step>0&&step<.2);
    distance+=step;
    prev=[x,z];
  }
  assert(distance>430&&distance<470);
});
