import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {seg} from '../navigation.js';
import {makeHaiqingPark,haiqingPools} from '../haiqing-park.js';
import {haiqingBlocked} from '../haiqing-site.js';
import {shellNiches} from '../haiqing-water.js';
import {waterTime} from '../club-water.js';

W.setData(data);
W.prepRoads();

test('the shells and their circular piers stay inside the west basin',()=>{
  const [west]=haiqingPools();
  assert.equal(shellNiches.length,6);
  for(const [i,[x,z]] of shellNiches.entries()){
    assert.ok(W.inside(west,x,z));
    for(const [j,a] of west.entries())assert.ok(seg(x,z,a,west[(j+1)%west.length])[0]>.73);
    for(const [a,b] of shellNiches.slice(0,i))assert.ok(Math.hypot(x-a,z-b)>1.5);
  }
});

test('a lone unmarked car no longer obscures the fan, retaining both marked bays',()=>{
  for(const [x,z] of [[-728.7,93.5],[-734,92.5]])assert.equal(haiqingBlocked({x,z,k:4}),false);
  assert.ok(haiqingBlocked({x:-722.9,z:93.2,k:4}));
});

test('every fountain arc touches water and wavelets follow the same clock as the spray',()=>{
  const mats={},mesh={},night=[],noop=()=>{};
  makeHaiqingPark({ground:W.ground,lin:W.lin,night,box:noop,walls:[],mats,
    buf:k=>mesh[k]??=new W.Buf(),tx:()=>null,
    cv:()=>[{},new Proxy({},{get:()=>noop})]},W.D.haiqing.sites);
  const a=mesh.haiqingJets;
  const y=mesh.haiqingRound.P[1],hits=new Set();
  for(let i=0;i<a.nv;i++){
    const x=a.P[3*i]+706,h=a.P[3*i+1]-y,z=a.P[3*i+2]-148.3;
    assert.ok(Number.isFinite(h)&&Math.hypot(x,z)<3.3);
    if(Math.abs(h)<.035&&Math.hypot(x,z)>2.85)
      hits.add((Math.round(Math.atan2(z,x)*7/Math.PI)+14)%14);
  }
  assert.equal(hits.size,14);
  for(const mat of [mats.haiqingRound,mats.haiqingJets]){
    const s={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>'};
    mat.onBeforeCompile(s);
    assert.equal(s.uniforms.fanTime,waterTime);
    assert.ok(!s.vertexShader.includes('\\n')&&!s.fragmentShader.includes('\\n'));
  }
});
