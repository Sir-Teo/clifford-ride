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

test('the raised basin clears the arcs and the clipped beds stay inside the island',()=>{
  const mats={},mesh={},night=[],noop=()=>{};
  const plants=makeHaiqingPark({ground:W.ground,lin:W.lin,night,box:noop,walls:[],mats,
    buf:k=>mesh[k]??=new W.Buf(),tx:()=>null,
    cv:()=>[{},new Proxy({},{get:()=>noop})]},W.D.haiqing.sites);
  const estate=W.pts(data.estate[0]),Y=mesh.haiqingRound.P[1];
  const radius=(x,z)=>Math.hypot(x+706,z-148.3);
  const points=b=>Array.from({length:b.nv},(_,i)=>Array.from(b.P.subarray(i*3,i*3+3)));
  assert.ok(Math.abs(Y-W.ground(-706,148.3)-.74)<1e-5);
  const water=points(mesh.haiqingWater).filter(([x,,z])=>radius(x,z)<4);
  for(const [r,y] of [[2.465,.339],[.515,1.388]]){
    const rim=water.filter(([x,,z])=>Math.abs(radius(x,z)-r)<.001);
    assert.ok(rim.length>=32&&rim.every(([,v])=>Math.abs(v-Y-y)<.001));
  }
  const bronze=points(mesh.haiqingBronze);
  assert.ok(bronze.length>1000);
  assert.ok(bronze.every(([x,y,z])=>radius(x,z)<1&&y>Y+.34&&y<Y+1.45));
  assert.ok(night.some(([m,a])=>m===mats.haiqingBronze&&a>0&&a<.2));
  const hedge=points(mesh.hedge).filter(([x,,z])=>radius(x,z)<6.86);
  assert.ok(hedge.length>1000);
  for(const [x,y,z] of hedge){
    const r=radius(x,z);
    assert.ok(W.inside(estate,x,z)&&r>=4.1&&r<6.2&&y<Y+.03);
  }
  const shrubs=plants.filter(p=>radius(p.x,p.z)<6.86);
  assert.equal(shrubs.length,38);
  for(const {k,x,z,s} of shrubs){
    const r=radius(x,z);
    assert.ok(k===2&&r-s>4.5&&r+s<5.78);
    assert.ok(W.inside(estate,x,z)&&W.roadGap(x,z)>s);
  }
  // Sample the actual stream triangles as they clear the pale rim.
  const b=mesh.haiqingJets,cloud=points(b);
  let above=0;
  for(let i=0;i<b.ni;i+=3){
    const [a,c,d]=Array.from(b.I.subarray(i,i+3),j=>cloud[j]);
    for(const q of [a,c,d,a.map((v,j)=>(v+c[j]+d[j])/3)]){
      const r=radius(q[0],q[2]);
      if(r<2.45||r>2.73)continue;
      above++;
      assert.ok(q[1]-Y>.53);
    }
  }
  assert.ok(above>140);
});
