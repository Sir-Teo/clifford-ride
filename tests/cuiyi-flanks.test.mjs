import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {cuiyiIndex} from '../cuiyi-site.js';
import {compactFifteen} from '../cuiyi-fifteen.js';
import {compactCuiyiSouth} from '../cuiyi-south.js';
import {cuiyiWalk,cuiyiWalkLift} from '../cuiyi-walk.js';
import {qingluPlan,qingluTrim} from '../qinglu-elevation.js';
import {serviceCourt} from '../cuiyi-flanks.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),pairs=cuiyiIndex(data.buildings,W.roads);
const owners=[56,63,70,847];

function site(){
  const mesh={},solids=[];
  return {...W,mesh,solids,buf:m=>mesh[m]??=new W.Buf(),tops:[],walls:[],night:[],fits:[],mats:{},
    box(){},cyl(){},sign(){},solid:(...q)=>solids.push(q)};
}
const compact=site();
compactFifteen(compact,roofs);
compactCuiyiSouth(compact,roofs);

test('only the surveyed east recesses on 绿怡东路 receive five bespoke edges',()=>{
  const found=[...new Set(pairs.values())].filter(t=>serviceCourt(t.p)!==undefined);
  assert.deepEqual(found.map(t=>t.members[0]).sort((a,b)=>a-b),owners);
  for(const {p,site} of found){
    const i=serviceCourt(p),alternate=p.with(i+2,[p[i+2][0]+.1,p[i+2][1]]);
    assert.equal(serviceCourt(alternate),undefined);
    assert.ok(qingluPlan(p,{}).every(w=>w.flank===undefined));
    assert.ok(qingluPlan(alternate,{cuiyi:site}).every(w=>w.flank===undefined));
    for(const [x,z] of p){
      assert.ok(W.inside(estate,x,z));
      assert.ok(estate.every((a,j)=>seg(x,z,a,estate[(j+1)%estate.length])[0]>487));
    }
  }
});

for(const bi of owners)test('full and compact stacks align with shelves and recess on pair '+bi,()=>{
  const pair=pairs.get(data.buildings[bi]),s=site(),p=pair.p;
  const {lo,top,p:compactP,walkup}=compact.tops.find(t=>t.bi===bi);
  assert.deepEqual(compactP,p);
  const walls=qingluPlan(p,{cuiyi:pair.site,walkup}),i=serviceCourt(p);
  assert.deepEqual(walls.filter(w=>w.flank!==undefined).map(w=>w.flank),[0,1,2,3,4]);
  for(let j=i;j<i+5;j++){
    assert.ok(walls[j].cells.every(c=>c==='solid'));
    qingluTrim(walls[j],{a:p[j],b:p[j+1],hi:lo,top:top-1,par:1,bi,fits:s.fits,
      trim:[1,1,1],tint:[1,1,1],Q:s.buf('plain'),buf:s.buf});
  }
  const [x,z]=p[i],back=p[i+2][0];
  assert.deepEqual(s.fits,compact.fits.filter(([,X,,Z])=>X>back&&X<x+.58&&Z<z&&Z>p[i+5][1]));
  const ac=s.fits.filter(([k])=>k===3),bars=s.fits.filter(([k])=>k===1);
  assert.equal(ac.length,bi===63?10:9);
  assert.equal(bars.length,10);
  assert.ok(bars.every(([,X,,Z])=>X===back+.01&&Z<p[i+1][1]&&Z>p[i+3][1]));
  const Q=s.mesh.plain;
  for(const [,X,Y,Z] of ac){
    assert.equal(X,x+.01);
    // The existing fitting's feet lie 35 cm below its origin.
    let support=false;
    for(let k=0;k<Q.nv;k++){
      const [u,h,v]=Q.P.subarray(3*k,3*k+3);
      if(u>x+.48&&Math.abs(v-Z)<.56&&Math.abs(h-Y+.35)<.001)support=true;
    }
    assert.ok(support);
  }
  if(bi===56)assert.ok(ac.some(([,X,Y,Z])=>Y-lo>5.62&&Y-lo<5.64&&Z> -384.4));
  for(const q of [Q,s.mesh.metal])for(let j=0;j<q.nv;j++){
    const [u,h,v]=q.P.subarray(3*j,3*j+3);
    assert.ok(W.inside(estate,u,v)&&u<x+.56&&h>lo-.001&&h<top);
    assert.ok(v<z+.001&&v>p[i+5][1]-.001);
  }
});

test('low planting opens the service view and the hydrant clears both riding lines',()=>{
  assert.ok(data.items.some(([x,z,k])=>x===922&&z===-4186&&k===0));
  assert.equal(W.D.items.filter(([x,z,k,s])=>x===862&&z===-4052&&k===0&&s===47).length,1);
  // Worst radius of the full/compact crowns including the distant cards.
  const tree=[86.2,-405.2],radius=8.63*.47;
  for(const i of [56,847]){
    const p=pairs.get(data.buildings[i]).p;
    assert.ok(p.every((a,j)=>seg(...tree,a,p[(j+1)%p.length])[0]>radius+1.26));
  }
  const path=W.roads[577].p;
  assert.ok(path.slice(1).every((a,i)=>seg(...tree,a,path[i])[0]>1.75));
  assert.ok(!W.D.items.some(([x,z,k])=>x===922&&z===-4186&&k===0));
  for(const compact of [true,false]){
    const s=site();
    cuiyiWalk(s,compact);
    assert.deepEqual(s.solids.filter(([x,z])=>x===92.06&&z===-384.99),[[92.06,-384.99,.29,.24]]);
    assert.ok(W.roadGap(92.06,-384.99)>2);
  }
});

test('paired ends of 578 leave the covers in the northern grass bed clear',()=>{
  const tree=[90.1,-344.1],radius=8.63*.44;
  assert.ok(data.items.some(([x,z,k])=>x===919&&z===-3418&&k===0));
  assert.equal(W.D.items.filter(([x,z,k,s])=>x===901&&z===-3441&&k===0&&s===44).length,1);
  for(const i of [63,70]){
    const p=pairs.get(data.buildings[i]).p;
    assert.ok(p.every((a,j)=>seg(...tree,a,p[(j+1)%p.length])[0]>radius+1.26));
    for(const [x,z] of p)
      assert.ok(estate.every((a,j)=>seg(x,z,a,estate[(j+1)%estate.length])[0]>547));
  }
  for(const [x,z,k] of W.D.items)if(k===0)for(const [u,v] of [[91.89,-343.06],[89.8,-341.62],[86.68,-342.42]])
    assert.ok(Math.hypot(u-x/10,v-z/10)>1.15);
});

for(const reduced of [true,false])test('covered scooter, outboard wheels and rounded planting clear the garden walk in '+(reduced?'compact':'full'),()=>{
  const s=site(),[bike]=cuiyiWalk(s,reduced);
  const {x,z}=bike,screen=s.mesh.scooterScreen;
  assert.equal(bike.s,-Math.PI/2);
  assert.ok(s.solids.some(([a,b,w,d])=>x===a&&z===b&&w>=1.728&&d>=.8));
  assert.ok(s.mats.scooterScreen.transparent&&!s.mats.scooterScreen.depthWrite);
  assert.equal(screen.nv,20);
  for(let j=0;j<screen.nv;j++){
    const [X,Y,Z]=screen.P.subarray(3*j,3*j+3);
    assert.ok(Math.abs(X-x)<=.865&&Math.abs(Z-z)<=.4&&Y>W.ground(X,Z)+1);
  }
  for(const side of [-1,1]){
    const u=x+.56,v=z+side*.283;
    const y=W.ground(u,v)+cuiyiWalkLift(u,v);
    let bottom=Infinity;
    for(let j=0;j<s.mesh.white.nv;j++){
      const [X,Y,Z]=s.mesh.white.P.subarray(3*j,3*j+3);
      if(Math.abs(X-u)<.21&&Math.abs(Z-v)<.05)bottom=Math.min(Y,bottom);
    }
    assert.ok(Math.abs(bottom-y)<.007);
  }
  const path=W.roads[578].p,hedge=s.mesh.hedge;
  for(let j=0;j<hedge.nv;j++){
    const [u,y,v]=hedge.P.subarray(3*j,3*j+3);
    assert.ok(W.inside(estate,u,v)&&y<W.ground(u,v)+1.03);
    if(v>=-365&&v<=-317){
      assert.ok(u<93.28);
      assert.ok(path.slice(1).every((a,i)=>seg(u,v,a,path[i])[0]>1.3));
    }
  }
});
