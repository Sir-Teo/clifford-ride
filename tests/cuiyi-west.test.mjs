import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {seg} from '../navigation.js';
import {cuiyiIndex} from '../cuiyi-site.js';
import {compactNine} from '../luyi-nine.js';
import {compactSixteen} from '../cuiyi-sixteen.js';
import {compactFifteen} from '../cuiyi-fifteen.js';
import {compactCuiyiSouth} from '../cuiyi-south.js';
import {qingluPlan,qingluTrim} from '../qinglu-elevation.js';
import {westCourt} from '../cuiyi-west.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),zone=W.pts(data.zones[34][3]);
const distance=(x,z,p)=>Math.min(...p.map((a,j)=>seg(x,z,a,p[(j+1)%p.length])[0]));
const pairs=cuiyiIndex(data.buildings,W.roads);
const sites=[[90,808],[83,822],[76,815],[69,831],[62,830],[857,865],[55,870],[49,872]];

function model(){
  const mesh={};
  return {...W,mesh,tops:[],walls:[],mats:{},night:[],fits:[],box(){},cyl(){},solid(){},sign(){},
    buf:m=>mesh[m]??=new W.Buf()};
}
const compact=model();
compactNine(compact,roofs);
compactCuiyiSouth(compact,roofs);
compactFifteen(compact,roofs);
compactSixteen(compact,roofs);

test('Only the eight avenue recesses from Eleventh through Sixteenth match, in both polygons',()=>{
  const matched=[...new Set(pairs.values())].filter(t=>westCourt(t.p)!==undefined);
  assert.deepEqual(matched.map(t=>t.members).sort((a,b)=>b[0]-a[0]),sites.toSorted((a,b)=>b[0]-a[0]));
  for(const {p,site,members:[bi]} of matched){
    for(const [x,z] of p){
      assert.ok(W.inside(estate,x,z)&&distance(x,z,estate)>(bi===55?386:bi===49?357:396));
      assert.ok(W.inside(zone,x,z)&&distance(x,z,zone)>2.4);
    }
    const i=westCourt(p);
    assert.equal(westCourt(p.toReversed()),undefined);
    assert.ok(qingluPlan(p,{}).every(w=>w.westCourt===undefined));
    for(let j=i;j<i+6;j++){
      const shifted=p.with(j,[p[j][0]+.1,p[j][1]]);
      assert.equal(westCourt(shifted),undefined);
      assert.ok(qingluPlan(shifted,{cuiyi:site}).every(w=>w.westCourt===undefined));
    }
  }
});

function frontage(bi){
  const {p,site:cuiyi}=pairs.get(data.buildings[bi]);
  const t=compact.tops.find(t=>t.bi===bi),{walkup,lo,top}=t;
  assert.deepEqual(t.p,p);
  const plan=qingluPlan(p,{cuiyi,walkup}),s=model();
  const i=westCourt(p);
  assert.deepEqual(plan.filter(w=>w.westCourt!==undefined).map(w=>w.westCourt),[0,1,2,3,4]);
  for(let j=i;j<i+5;j++){
    const w=plan[j];
    assert.ok(w.cells.every(c=>c==='solid'));
    assert.equal(w.flank,undefined);
    assert.equal(w.principal,false);
    qingluTrim(w,{a:p[j],b:p[j+1],hi:lo,top:top-1,par:1,bi,fits:s.fits,
      trim:[1,1,1],tint:[1,1,1],Q:s.buf('plain'),buf:s.buf});
  }
  return {s,t,i};
}

for(const [bi,other] of sites)test('The compact and full condensers land on their brackets at '+bi+' + '+other,()=>{
  const {s,t:{p,lo,top},i}=frontage(bi);
  const back=p[i+2][0],Q=s.mesh.plain;
  const fittings=compact.fits.filter(([,x,,z])=>x<back+.1&&z>p[i][1]+.15&&z<p[i+5][1]-.15);
  assert.deepEqual(s.fits,fittings);
  assert.equal(s.fits.length,bi===90||bi===83?8:10);
  for(const [k,x,y,z,yaw] of s.fits){
    assert.equal(k,3);
    assert.ok(x<back-3&&Math.sin(yaw)<-.999&&y>lo+1&&y<top-1.3);
    let feet=0;
    for(let j=0;j<Q.nv;j++){
      const [u,v,w]=Q.P.subarray(j*3,j*3+3);
      if(u<x-.45&&Math.abs(v-y+.35)<.001&&Math.abs(w-z)<.64)feet|=w>z?1:2;
    }
    assert.equal(feet,3);
  }
  // The upper grille below one raised unit is visible on the south pier.
  if(bi===90)assert.ok(s.fits.some(([,x,y,z])=>z> -260.5&&Math.abs(y-lo-11.625)<.001));
  const panes=s.mesh.dquPane;
  assert.equal(panes.nv,4*4*5);
  for(let f=0;f<5;f++){
    const widths=[];
    for(let j=0;j<4;j++){
      const k=12*(4*f+j),[x,y,z,u,,v]=panes.P.subarray(k,k+6);
      assert.ok(Math.abs(x-back)<.17&&Math.abs(y-lo-3.1*f-.8)<.04);
      widths.push(Math.round(Math.hypot(u-x,v-z)*1000));
    }
    assert.deepEqual(widths,[609,1114,1114,609]);
  }
});

test('Every new triangle faces outward, stays inside both boundaries and clears the paths and street entrances',()=>{
  let triangles=0;
  for(const [bi] of sites){
    if(bi===55){
      assert.ok(triangles<9200,triangles+" triangles");
      triangles=0;
    }
    const {s,t:{walkup:e,lo,top}}=frontage(bi);
    assert.deepEqual(e.hits,[]);
    for(const {P,N,I,nv,ni} of Object.values(s.mesh)){
      triangles+=ni/3;
      for(let j=0;j<nv;j++){
        const [x,y,z]=P.subarray(j*3,j*3+3);
        assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z));
        assert.ok(y>=lo-.15&&y<top&&W.roadGap(x,z)>1.75);
        assert.ok(Math.abs((x-e.x)*e.dx+(z-e.z)*e.dz)>5.9);
      }
      for(let j=0;j<ni;j+=3){
        const [a,b,c]=I.subarray(j,j+3).map(v=>v*3);
        const [x,y,z]=P.subarray(a,a+3),[nx,ny,nz]=N.subarray(a*4/3,a*4/3+3);
        const u=P[b]-x,v=P[b+1]-y,w=P[b+2]-z;
        const U=P[c]-x,V=P[c+1]-y,D=P[c+2]-z;
        const dot=nx*(v*D-w*V)+ny*(w*U-u*D)+nz*(u*V-v*U);
        assert.ok(dot>0,[bi,j,dot].join());
      }
    }
  }
  assert.ok(triangles<3100,triangles+" triangles for Sixteenth");
});
