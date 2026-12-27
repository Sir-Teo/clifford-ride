import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {roadIndex,seg} from '../navigation.js';
import {sceneBuildings} from '../hupan-site.js';
import {westernGardens} from '../western-gardens.js';
import {yueGardens} from '../yue-gardens.js';

W.setData(data);
W.prepRoads();
const plants=westernGardens(W.D,W.roads,W.D.items,W.rng);
const road=W.roads[20];

test('both graphics modes share bounded, repeatable western planting',()=>{
  const all=yueGardens(W.D.yue.sites,W.roads,W.D.items);
  assert.deepEqual(all.slice(-plants.length),plants);
  assert.deepEqual(westernGardens(W.D,W.roads.with(20,null),W.D.items,W.rng),[]);
  const trees=plants.filter(p=>p.k<2);
  assert.ok(trees.length>=15&&trees.length<=32);
  assert.ok(plants.length>450&&plants.length<800);
  for(const t of plants){
    assert.ok([t.x,t.z,t.s,t.stretch,t.azimuth,...t.c].every(Number.isFinite));
    assert.ok(t.s>0&&t.stretch>0&&Number.isFinite(W.ground(t.x,t.z)));
  }
  for(const [a,b] of [[210,280],[542,610]]){
    const counts=plants.filter(p=>{
      const [x,z,u,v]=W.at(road,(a+b)*.5);
      return Math.abs((p.x-x)*u+(p.z-z)*v)<(b-a)*.5;
    });
    assert.ok(counts.length>65&&counts.some(p=>p.k<2));
  }
});

test('the upper bank stays clear of buildings, drives, parking and the whole pavement',()=>{
  const {roadH}=roadIndex(W.roads);
  const shells=sceneBuildings(W.D).map(b=>W.pts(b[4])).filter(p=>
    p.some(([x,z])=>x> -1160&&x< -620&&z>500&&z<940));
  const cars=W.D.items.filter(([x,z,k])=>k===4&&x> -11600&&x< -6200&&z>5000&&z<9400);
  for(const {x,z,k,s} of plants){
    const radius=s*[6.25,3.11,1][k];
    for(const [a,b,r] of roadH.get(x,z)){
      assert.ok(seg(x,z,a,b)[0]>radius+r.w/2+(r.s?2.1:0)+.15);
    }
    for(const [X,Z] of cars)assert.ok(Math.hypot(x-X/10,z-Z/10)>radius+3.1);
    for(const p of shells){
      if(Math.hypot(p[0][0]-x,p[0][1]-z)>100)continue;
      assert.ok(!W.inside(p,x,z));
      for(let i=0;i<p.length;i++)assert.ok(seg(x,z,p[i],p[(i+1)%p.length])[0]>radius+.3);
    }
  }
});

test('the uphill pavement stays below 15 cm of rise across its 2.1 m width',()=>{
  for(let d=207;d<=600;d+=.25){
    const [x,z,u,v]=W.at(road,d),height=t=>W.ground(x+v*t,z-u*t);
    assert.ok(Math.abs(height(5.9)-height(3.8))<.15);
  }
});
