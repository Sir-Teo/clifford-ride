import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {segmentDistance} from '../navigation.js';
import {amenityRoofs,lakeSites} from '../estate-annexes.js';
import {shoreCourt} from '../lake-recreation.js';
import {courtY,shoreCourtLift,shoreCourtGrade,shoreVerge} from '../lake-court-plan.js';

W.setData(data);
W.prepRoads();
const ground=W.ground;
const walls=[],boxes=[],hoops=[],batches={};
shoreCourt({ground,walls,lin:W.lin,box:(...a)=>boxes.push(a),hoop:(...a)=>hoops.push(a),
  buf:m=>batches[m]??=new W.Buf()});

test('a level playing surface replaces the slope without moving the shoreline or the road',()=>{
  const {step,nx}=data.terrain,H=new Float32Array(data.terrain.h.length);
  assert.equal(shoreCourtGrade(W.D,{H,nx,step},data.box),true);
  let n=0;
  H.forEach((h,i)=>{
    if(!h)return;
    n++;
    const x=data.box[0]+i%nx*step,z=data.box[2]+Math.floor(i/nx)*step;
    assert.ok((x===518||x===530)&&z>=476&&z<=524);
  });
  assert.equal(n,10);
  for(let x=519.7;x<535.7;x+=.4)for(let z=476.5;z<506.5;z+=.5){
    const h=shoreCourtLift(x,z,ground);
    assert.ok(h>.055&&h<.19);
    assert.ok(Math.abs(ground(x,z)+h-courtY)<1e-6);
  }
  assert.equal(shoreCourtLift(545,492,ground),0);
  assert.equal(shoreCourtLift(500,492,ground),0);
  assert.equal(hoops.length,2);
  assert.ok(boxes.length*12+Object.values(batches).reduce((n,b)=>n+b.ni/3,0)<1700);
});

test('both path openings, the passage and the south fence gate clear the planting and seats',()=>{
  const trees=W.D.items.filter(([x,z,k])=>x>5160&&x<5400&&z>4730&&z<5290&&k<3)
    .map(([x,z,k])=>({x:x/10,z:z/10,k}));
  shoreVerge(trees);
  const route=[[538.81,507.7],[531.04,507.7],[531.04,481.3],[527.7,491.5],[531.04,502.3],
    [531.04,507.7],[533.96,507.7],[533.96,516.95],[527.26,516.95],[533.96,516.95],
    [533.96,520.76],[538.6,520.76]];
  const roofs=amenityRoofs(W);
  assert.ok(roofs.every(({p})=>!W.inside(p,525,477)));
  assert.ok(roofs.some(({p})=>W.inside(p,554.9,485)));
  for(const z of [512.15,521.75])assert.ok(roofs.some(({p})=>W.inside(p,530,z)));
  for(let i=1;i<route.length;i++)for(let j=0;j<=100;j++){
    const [x,z]=route[i].map((v,k)=>v+(route[i-1][k]-v)*j/100);
    assert.ok(shoreCourtLift(x,z,ground)>0);
    for(const {p} of roofs)assert.ok(!W.inside(p,x,z));
    for(const [a,b,u,v] of walls)assert.ok(segmentDistance(x,z,[a,b],[u,v])>.54);
    for(const t of trees)assert.ok(Math.hypot(x-t.x,z-t.z)>.49);
  }
});

test('the south pavilion clears the full width of path 713 at its bend',()=>{
  const site=lakeSites.find(([x])=>x===437.5),[x,z,w,d]=site;
  const r=W.roads[713];
  for(const X of [x-w/2,x,x+w/2]){
    for(let j=1;j<r.p.length;j++)assert.ok(segmentDistance(X,z+d/2,r.p[j-1],r.p[j])>r.w/2+.25);
  }
});
