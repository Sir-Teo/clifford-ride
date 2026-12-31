import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {driveFittings} from '../yihu-posts.js';
import {drive,linkLift} from '../yihu-link-plan.js';
import {segmentDistance} from '../navigation.js';

W.setData(raw);
W.prepRoads();
const walls=[],solids=[],feet=[],faces=[];
let triangles=0;
const mesh={quad:(a,b,c,d,n)=>{
  faces.push({p:[a,b,c,d],n});
  triangles+=2;
}};
driveFittings({...W,walls,details:{batch:m=>{assert.equal(m,'metal');return mesh}},
  solid:(...p)=>solids.push(p),cyl:(m,x,y,z,r,h,c,sides)=>{triangles+=4*sides},
  box:(m,x,y,z,w,h,d)=>{triangles+=12;if(w===d&&w>.2)feet.push([x,z])}});

test('six silver posts leave the central passage open beside the van',()=>{
  const posts=solids.filter(([,,w])=>w===.132);
  assert.equal(posts.length,6);
  for(const [i,[x,z]] of posts.entries()){
    if(i)assert.ok(Math.hypot(x-posts[i-1][0],z-posts[i-1][1])>.99);
    assert.ok(segmentDistance(x,z,[663.47,747.61],[669.4,747.25])>.42);
    assert.ok(faces.some(({p,n})=>n[1]===1&&Math.hypot(x-p[0][0],z-p[0][2])<.04&&
      p[0][1]>W.ground(x,z)+.92));
  }
});

test('both round covers and lifting slots follow the apron without a step',()=>{
  for(const d of [-4.76,-7.38]){
    const [x,z]=drive.point(40.9,d);
    const cover=faces.filter(({p})=>Math.hypot(p[0][0]-x,p[0][2]-z)<.33);
    assert.equal(cover.length,16);
    for(const {p} of cover)for(const [u,y,v] of p){
      assert.equal(linkLift(u,v),.128);
      const lift=y-W.ground(u,v)-.128;
      assert.ok(lift>.008&&lift<.018);
    }
  }
});

test('all eight chains terminate at square feet with one lid on each post',()=>{
  assert.equal(feet.length,15);
  assert.equal(walls.length,8);
  for(const [x,z,X,Z] of walls)for(const [a,b] of [[x,z],[X,Z]])
    assert.ok(feet.some(([u,v])=>u===a&&v===b));
  for(const [x,z] of feet){
    const lids=faces.filter(({p,n})=>n[1]===1&&p.every(([a,y,b])=>
      Math.hypot(a-x,b-z)<.053&&Math.abs(y-W.ground(x,z)-.793)<.0001));
    assert.equal(lids.length,3);
  }
  assert.ok(triangles<2300,triangles);
});
