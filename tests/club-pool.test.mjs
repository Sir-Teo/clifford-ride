import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {clubPool} from '../club-pool.js';
import {flumeAt,flumeLength} from '../club-flume.js';
import {canal,lagoon,upperWalk,lowerWalk,channelDeck,gardenDeck,walkTop} from '../club-water.js';
import {atWaterClub} from '../water-club.js';

W.setData(data);
W.prepRoads();
const panels={},mats={},boxes=[],poles=[],walls=[],spans=[],labels=[];
const trees=clubPool({buf:k=>panels[k]??=new W.Buf(),lin:W.lin,mats,walls,
  box:(...a)=>boxes.push(a),cyl:(...a)=>poles.push(a),beam:(...a)=>spans.push(a),
  sign:(...a)=>labels.push(a),ball(){}});
const area=p=>Math.abs(p.reduce((s,[x,z],i)=>{
  const [X,Z]=p[(i+1)%p.length];
  return s+x*Z-X*z;
},0))/2;

test('both water planes fit the correct apron, clear the promenades and sit above the terrain',()=>{
  const b=panels.clubWater;
  let sum=0;
  for(let i=0;i<b.ni;i+=3){
    const v=Array.from(b.I.subarray(i,i+3),j=>Array.from(b.P.subarray(3*j,3*j+3)));
    assert.equal(v[0][1],v[1][1]);
    assert.equal(v[1][1],v[2][1]);
    sum+=area(v.map(([x,,z])=>[x,z]));
    for(const [x,y,z] of v){
      assert.ok(y>W.ground(x,z)+.016,`emergent terrain at ${x}, ${z}`);
      assert.ok(W.inside(y<33.3?gardenDeck:channelDeck,x,z));
      assert.ok(!W.inside(upperWalk,x,z)&&!W.inside(lowerWalk,x,z));
      assert.ok(W.roadGap(x,z)>3);
    }
  }
  assert.ok(Math.abs(sum-area(canal)-area(lagoon))<.01);
  for(const ring of [lagoon,canal,upperWalk,lowerWalk,gardenDeck,channelDeck]){
    for(let i=0;i<ring.length;i++){
      const span=[...ring[i],...ring[(i+1)%ring.length]];
      assert.ok(walls.some(w=>span.every((v,j)=>w[j]===v)),`missing bike barrier at ${span}`);
    }
  }
  assert.ok(labels.some(([t])=>t==='CLIFFORD WONDERLAND'));
});

test('open slide descends smoothly, including at the two changes of curvature and level exit',()=>{
  let last=flumeAt(0);
  for(let i=1;i<=2400;i++){
    const v=flumeAt(i*flumeLength/2400);
    assert.ok(v.y<last.y&&v.y>33.17);
    assert.ok(Math.abs(Math.hypot(v.dx,v.dz)-1)<1e-9);
    assert.ok(Math.hypot(last.dx-v.dx,last.dz-v.dz)<.015);
    assert.ok(Math.abs(Math.hypot(v.x-last.x,v.z-last.z)-flumeLength/2400)<1e-6);
    assert.ok(W.inside(lagoon,v.x,v.z));
    if(i>=2390)for(const s of [-1,1])
      assert.ok(W.inside(lagoon,v.x+s*.82*v.dz,v.z-s*.82*v.dx));
    last=v;
  }
  assert.ok(last.y<33.5&&flumeAt(flumeLength-.1).y-last.y<.001);
});

test('the stair opens onto both landings and clears the promenade rail',()=>{
  const steps=boxes.filter(([,x,,,w,h])=>Math.abs(x-710.74)<.001&&w===1.43&&h===.16);
  assert.equal(steps.length,28);
  assert.ok(Math.abs(steps.at(-1)[2]+.16-walkTop)<.02);
  assert.ok(W.inside(lowerWalk,steps.at(-1)[1],steps.at(-1)[3]));
  for(const [,x,y,z,w,h] of boxes){
    if((z< -787.4&&z> -787.65&&y>43.47)||(z> -783.5&&z< -783.2&&y>walkTop+.1&&y<walkTop+1.3))
      assert.ok(Math.abs(x-710.74)>w/2+.62,JSON.stringify([x,y,z,w,h]));
  }
});

test('the whole park builds finite indexed batches, rooted palms and clear approaches',()=>{
  for(const [m,b] of Object.entries(panels)){
    assert.ok(b.ni>0&&b.ni%3===0,m);
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.U.subarray(0,b.nv*2).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  }
  for(const [,p,q,w,h] of spans)assert.ok(p.distanceTo(q)>1e-4&&w>0&&h>0);
  for(const [,x,y,z,w,h,d] of boxes)assert.ok([x,y,z].every(Number.isFinite)&&w>0&&h>0&&d>0);
  for(const [,x,y,z,r,h] of poles)assert.ok([x,y,z].every(Number.isFinite)&&r>0&&h>0);
  assert.ok(trees.filter(t=>t.k===1).length>20);
  for(const {x,y,z} of trees){
    if(x<635){assert.ok(y===undefined&&W.roadGap(x,z)>6);continue}
    assert.ok(y>W.ground(x,z)&&W.roadGap(x,z)>1);
    if(y<walkTop-.05)assert.ok(!W.inside(canal,x,z)&&!W.inside(upperWalk,x,z)&&!W.inside(lowerWalk,x,z));
  }
  assert.ok(atWaterClub({x:633,z:-809,k:2}));
  assert.ok(!atWaterClub({x:619,z:-809,k:2}));
});

test('the four splash plumes recycle below the surface and share the pool clock',async()=>{
  const {waterTime}=await import('../club-water.js');
  const b=panels.clubSpray;
  const shader={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>',uniforms:{}};
  mats.clubSpray.onBeforeCompile(shader);
  assert.equal(shader.uniforms.jetTime,waterTime);
  const landing=[[700.878,-807.41],[702.107,-805.91],[724.64,-805.24],[704.31,-799.3]];
  const count=landing.map(()=>0);
  for(let j=0;j<b.nv;j++){
    if(b.U[2*j]<1.5)continue;
    const [x,y,z]=b.P.subarray(3*j,3*j+3);
    assert.ok(y<33.17&&W.inside(lagoon,x,z));
    const patch=landing.findIndex(([a,c])=>Math.hypot(x-a,z-c)<.38);
    assert.ok(patch!==-1);
    count[patch]++;
  }
  assert.ok(count.every(n=>n>100));
});
