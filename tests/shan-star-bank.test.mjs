import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {seg} from '../navigation.js';
import {starBank,starBankLift,chainPosts,bankPlants} from '../shan-star-bank.js';
import {circle,outer} from '../shan-star-plan.js';
import {courtBanks,courtLift} from '../shan-court.js';

W.setData(raw);
W.prepRoads();
const {ground}=W;
const bounds=[raw.estate[0],raw.zones[4][3]].map(W.pts);
const walls=[],paving=[],metal=[],stone=[];
const check=(x,z)=>{
  for(const limit of bounds)assert.ok(W.inside(limit,x,z));
  assert.ok(W.roadGap(x,z)>4);
};
starBank({walls,ground,
  mesh(g,x,y,z){
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++)check(x+p.getX(i),z+p.getZ(i));
    stone.push([g.type,x,y,z]);
  },
  bar(a,b){for(const [x,,z] of [a,b])check(x,z)},
  quad(m,points){
    for(const [x,y,z] of points){check(x,z);assert.ok(Number.isFinite(y))}
    if(m==='pave')paving.push(points);
    if(m==='metal')metal.push(points);
  }});

test('Six posts follow the outside of the circle, with five runs of links above the paving',()=>{
  const posts=stone.filter(([type])=>type==='LatheGeometry');
  assert.deepEqual(posts.map(([,x,,z])=>[x,z]),chainPosts);
  assert.equal(posts.length,6);
  assert.equal(metal.length,5*15*8);
  for(const points of metal)for(const [x,y,z] of points){
    const lift=starBankLift(x,z,ground);
    assert.ok(lift>.06&&y-ground(x,z)-lift>.14);
  }
  for(let i=1;i<chainPosts.length;i++){
    const link=[...chainPosts[i-1],...chainPosts[i]];
    assert.ok(walls.some(w=>w.every((x,j)=>x===link[j])));
    assert.ok(seg(...circle,chainPosts[i-1],chainPosts[i])[0]>outer+.23);
  }
});

test('The pale corner follows the bank without clipping soil. Three risers end at the stone return',()=>{
  assert.equal(paving.length,28*12+3);
  for(const [i,p] of paving.entries()){
    const [x,y,z]=p[0].map((value,k)=>(value+p[1][k]+p[2][k]+p[3][k])/4);
    const lift=courtLift(x,z,ground);
    assert.ok(y>ground(x,z)+.1);
    assert.ok(Math.abs(y-ground(x,z)-lift)<(i<336?.001:.066));
  }
  const steps=paving.slice(-3).map(p=>p[0][1]);
  for(let i=1;i<steps.length;i++)assert.ok(Math.abs(steps[i]-steps[i-1]-.129)<1e-6);
  assert.equal(stone.filter(([type])=>type==='IcosahedronGeometry').length,45);
  assert.equal(courtLift(-1304,132.4,ground),0);
});

test('All 21 new shrubs clear the route, and the whole outer inlay is rideable',()=>{
  assert.equal(bankPlants().length,21);
  for(const {x,z,s} of bankPlants()){
    for(const a of [-s,s])for(const b of [-s,s])check(x+a,z+b);
    assert.equal(starBankLift(x,z,ground),0);
  }
  const plants=courtBanks().filter(t=>t.k<2);
  for(let i=0;i<720;i++){
    const a=Math.PI*i/360,x=circle[0]+9.65*Math.cos(a),z=circle[1]+9.65*Math.sin(a);
    assert.equal(courtLift(x,z,ground),.19);
    for(const w of walls)assert.ok(seg(x,z,w.slice(0,2),w.slice(2))[0]>1.12);
    for(const t of plants)assert.ok(Math.hypot(x-t.x,z-t.z)>1.04);
  }
});
