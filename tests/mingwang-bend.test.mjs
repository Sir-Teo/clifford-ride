import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {mingwangBend} from '../mingwang-bend.js';
import {mingwangBlocked} from '../mingwang-site.js';
import {zebraCrossings} from '../tactile.js';

W.setData(data);
W.prepRoads();

function draw(D){
  const patches=[],balls=[],walls=[],boxes=[],batches={};
  const trees=mingwangBend({D,roads:W.roads,walls,ground:W.ground,rng:W.rng,lin:W.lin,
    buf:m=>batches[m]??=new W.Buf(),cyl(){},solid(){},
    box:(...args)=>boxes.push(args),ball:(...args)=>balls.push(args),
    patch:(...args)=>patches.push(args)});
  return {trees,boxes,patches,balls,walls,batches};
}

test('stripes meet the brick opening and four stones leave a walkable centre gap',()=>{
  const {balls,patches,walls,trees}=draw({});
  assert.equal(patches.length,1);
  const [a,b,A,B]=patches[0],x=(a+A)/2;
  const marks=zebraCrossings(W.roads);
  assert.equal(marks.get(W.roads[437]).length,1);
  for(const i of [11,568]){
    const r=W.roads[i],d=marks.get(r).at(i===11?-1:0);
    assert.ok(Math.abs(W.at(r,d)[0]-x)<.001);
  }
  assert.equal(balls.length,4);
  for(const [,X,y,z,r]of balls){
    assert.ok(X>a&&X<A&&z>b&&z<b+1);
    assert.ok(Math.abs(X-x)-r>.33);
    assert.ok(y-W.ground(X,z)>.46&&W.roadGap(X,z)>r+.3);
  }
  for(const wall of walls)for(const i of [0,2]){
    assert.ok(wall[i]<=a+.001||wall[i]>=A-.001);
    assert.ok(W.roadGap(wall[i],wall[i+1])>.31);
  }
  assert.equal(trees.length,10);
  for(const t of trees){
    assert.equal(t.k,1);
    assert.ok(t.z>b&&t.z<B&&W.roadGap(t.x,t.z)>3.6);
    assert.ok(mingwangBlocked(t));
  }
  assert.ok(mingwangBlocked({x:779.8,z:-600.4,k:0}));
  assert.ok(!mingwangBlocked({x:755.7,z:-595.5,k:3}));
});

test('the temporary return abuts the green hoarding and keeps all rails outside live lanes',()=>{
  const {boxes,patches,walls,batches}=draw(W.D);
  assert.equal(patches.length,2);
  const rails=walls.filter(([x])=>x>790);
  assert.equal(rails.length,7);
  const [, ,x,z]=rails[1];
  const [a,b]=W.pts(W.D.hongfu[4]);
  const gap=Math.abs((z-a[1])*(b[0]-a[0])-(x-a[0])*(b[1]-a[1]))/Math.hypot(b[0]-a[0],b[1]-a[1]);
  assert.ok(gap<.12);
  for(const [,x,y,z,w,h,d]of boxes){
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&Math.min(w,h,d)>0);
    assert.ok(W.roadGap(x,z)>2.3);
  }
  assert.ok(boxes.length<350);
  for(const {P,nv}of Object.values(batches))assert.ok(P.subarray(0,nv*3).every(Number.isFinite));
});

test('interlocking refuge bricks, shaded plinths and centre clearance',()=>{
  const {balls,batches,patches}=draw({});
  const [[x,z,X,Z,px,paint]]=patches;
  assert.equal(px,28);
  const shadows=[],rects=[];
  paint({fillRect:(...r)=>rects.push(r),createRadialGradient(...a){
    shadows.push(a);
    return {addColorStop(){}};
  }},X-x,Z-z);
  const unit=(X-x)/32;
  for(const [w,h] of [[1,2],[2,1]])assert.ok(rects.filter(([,,a,b])=>
    Math.abs(a+.018-unit*w)<1e-5&&Math.abs(b+.018-unit*h)<1e-5).length>300);
  assert.equal(shadows.length,4);
  const {P,nv}=batches.plain;
  for(const [i,[,a,,b]] of balls.entries()){
    assert.ok(Math.abs(a-x-shadows[i][0])<.001&&Math.abs(b-z-shadows[i][1])<.001);
    const levels=new Set();
    for(let j=0;j<nv;j++){
      const [u,y,v]=P.subarray(j*3,j*3+3);
      if(Math.hypot(u-a,v-b)>.24)continue;
      assert.ok(Math.abs(u-(x+X)/2)>.33);
      levels.add(Math.round((y-W.ground(a,b))*1000));
    }
    assert.deepEqual([...levels].sort(),[170,252,278,344]);
  }
});
