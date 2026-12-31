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

test('the north turn keeps an even walking pace between the two survey anchors',()=>{
  const knots=insideWalk(road);
  assert.equal(knots[12][0],road.L[11]);
  assert.equal(knots[17][0],road.L[16]);
  let distance=0;
  for(let i=12;i<17;i++)distance+=Math.hypot(knots[i+1][1]-knots[i][1],knots[i+1][2]-knots[i][2]);
  const step=.1*distance/(road.L[16]-road.L[11]);
  assert(step>.09&&step<.1);
  for(const dir of [-1,1])for(let i=12;i<17;i++){
    const [a,x,z]=knots[i],[b,X,Z]=knots[i+1];
    const s=(a+b)/2;
    const [u,v,tx,tz]=insidePoint(knots,s,dir);
    const [U,V]=insidePoint(knots,s+dir*.1,dir);
    assert(Math.hypot(u-(x+X)/2,v-(z+Z)/2)<1e-8);
    assert(Math.abs(Math.hypot(U-u,V-v)-step)<1e-8);
    assert(Math.abs((U-u)*tx+(V-v)*tz-step)<1e-8);
  }
});
