import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {worksCorner} from '../east-works-corner.js';
import {worksBlocked} from '../east-works.js';

W.setData(data);
W.prepRoads();
test('市广路 561 has a clear channel past the corner posts onto 耀福街 567',()=>{
  const boxes=[],walls=[],solids=[],quads=[],trim=new W.Buf();
  worksCorner({ground:W.ground,walls,box:(...q)=>boxes.push(q),solid:(...q)=>solids.push(q),
    buf:t=>{assert.equal(t,'pave');return {quad:(...q)=>q[4][1]?quads.push(q.slice(0,4)):trim.quad(...q)}}});
  assert.equal(trim.ni,50*6);
  const indices=trim.I.slice(0,trim.ni);
  trim.orient();
  assert.deepEqual(trim.I.subarray(0,trim.ni),indices);
  assert.ok(trim.P.subarray(0,trim.nv*3).every(Number.isFinite));
  assert.ok(boxes.length*12+quads.length*2+trim.ni/3<=506);
  assert.equal(solids.length,4);
  const [a,b,c,d]=data.roads[561][5].map(v=>v/10);
  const gap=(x,z)=>((z-b)*(c-a)-(x-a)*(d-b))/Math.hypot(c-a,d-b);
  assert.equal(solids.filter(([x,z])=>gap(x,z)<0).length,2);
  for(const [x,z] of solids){
    assert.ok(Math.abs(gap(x,z))>1.04);
    assert.ok(W.roadGap(x,z)>2);
  }
  assert.equal(walls.length,2);
  assert.deepEqual(walls[0].slice(2),walls[1].slice(0,2));
  for(const [x,z,u,v] of walls)for(let i=0;i<=40;i++){
    const X=x+(u-x)*i/40,Z=z+(v-z)*i/40;
    assert.ok(gap(X,Z)>5&&W.roadGap(X,Z)>4);
  }
  for(const q of quads){
    for(const [x,y,z] of q)assert.ok(Math.abs(y-W.ground(x,z)-.069)<1e-6);
    for(let i=0;i<4;i++){
      const [x,,z]=q[i],[u,,v]=q[(i+1)%4],[X,,Z]=q[(i+2)%4];
      assert.ok((v-z)*(X-x)-(u-x)*(Z-z)>0);
    }
  }
  const t={x:1172.7,z:-833};
  assert.ok(worksBlocked({...t,k:0},W.inside));
  assert.ok(!worksBlocked({...t,k:3},W.inside));
  assert.ok(!worksBlocked({x:1162.7,z:-813.9,k:0},W.inside));
});
