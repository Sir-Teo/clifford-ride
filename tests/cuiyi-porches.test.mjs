import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import * as W from '../world.js';
import {grid} from '../road-surface.js';
import {restoreMap} from '../map-snapshot.js';
import {porchGrid} from '../cuiyi-porch-plan.js';
import {compactCuiyiEast} from '../cuiyi-east.js';
import {compactSixteen,sixteenLift,sixteenEdge,sixteenAxis} from '../cuiyi-sixteen.js';
import {compactSeventeen,seventeenLift} from '../cuiyi-seventeen.js';
import {porchTiles} from '../cuiyi-sixteen-gates.js';
import {qingluDoors} from '../qinglu-doors.js';

W.setData(data);
W.prepRoads();
const plans=W.walkupLayout().plans;
const ids=[42,48,49,55,871,898];
const sites=ids.map(i=>plans.get(W.D.buildings[i]));
const polygons=[data.estate[0],data.zones[34][3]].map(W.pts);
const within=(x,z)=>polygons.every(p=>W.inside(p,x,z));
const near=(a,b,t=.00001)=>assert.ok(Math.abs(a-b)<t,[a,b].join());
const {ground}=W;

test('only the six western thresholds change to low sills in both profiles',()=>{
  const m={},compact={...W,tops:[],walls:[],night:[],fits:[],mats:{},box(){},cyl(){},solid(){},
    buf:k=>m[k]??=new W.Buf()};
  compactCuiyiEast(compact,roofs);
  compactSixteen(compact,roofs);
  compactSeventeen(compact,roofs);
  for(const rows of [Array.from(plans.values()),compact.tops]){
    const sills=rows.filter(t=>t.walkup?.sill).sort((a,b)=>a.walkup.sill-b.walkup.sill);
    assert.deepEqual(sills.map(t=>t.walkup.sill),ids);
    for(const {p,lo,walkup:e} of sills){
      assert.equal(e.steps,1);
      near(e.y-e.grade,.066);
      near(lo,roofs.find(t=>t.p[0][0]===p[0][0]&&t.p.join()===p.join()).lo,.0051);
      const h=(f,u,d)=>f(e.x+e.dx*u+e.nx*d,e.z+e.dz*u+e.nz*d);
      const fall=(f,d)=>Math.abs(h(f,.94,d)-h(f,-.94,d))/1.88;
      assert.ok(fall(grid,1.37)>.078);
      for(let d=.05;d<=1.4;d+=.05)assert.ok(fall(ground,d)<.016);
      for(const u of [-.94,0,.94]){
        const sill=e.y-h(ground,u,1.37)-.144;
        assert.ok(sill>.05&&sill<.082);
        for(let d=1.37;d<e.depth;d+=.05)
          assert.ok(Math.abs(h(ground,u,d+.05)-h(ground,u,d))<.0075);
      }
    }
  }
  assert.equal(porchGrid(grid,data),undefined);
  assert.equal(porchGrid((x,z)=>grid(x,z)+.02,W.D),undefined);
});

test('all five legible numbers stand proud of the angled lantern bands',()=>{
  for(const t of sites){
    const {walkup:e}=t,sides=new Set();
    qingluDoors([t],{ground,box(){},buf:m=>({quad(...q){
      if(m!=='white')return;
      for(const [x,y,z] of q.slice(0,4)){
        assert.ok(within(x,z));
        near((x-e.x)*e.nx+(z-e.z)*e.nz,1.463);
        assert.ok(y-e.y>2.62&&y-e.y<2.79);
        sides.add(Math.sign((x-e.x)*e.dx+(z-e.z)*e.dz));
      }
    }})});
    assert.deepEqual([...sides],e.sill===48?[1]:e.sill===49||e.sill===42?[-1,1]:[]);
  }
});

test('the outer tiles clear the soil and reach the corresponding street or parking strip',()=>{
  for(const t of sites){
    const {walkup:e,cuiyi:{roadIndex:i}}=t;
    const {x,z,nz}=e,lift=i===598?sixteenLift:seventeenLift;
    const edge=i===599?-555.3-nz*2.3:sixteenAxis(x)-(nz>0?2.3:-sixteenEdge(x));
    const end=Math.abs(z-edge);
    let n=0;
    porchTiles({...W,buf:()=>({quad(...q){
      if(q[4][1]!==1)return;
      n++;
      for(const p of q.slice(0,4)){
        const [x,y,z]=p;
        assert.ok(within(x,z));
        const h=y-ground(x,z);
        assert.ok(h>.136&&h<.145);
      }
    }})},x,z,nz,end);
    assert.ok(n>50);
    for(let d=1.38;d<=end;d+=.02)for(const u of [-.9,0,.9])
      assert.equal(lift(x+u,z+nz*d),.144);
  }
});

test('all six modified terrain cells are internal and the same in the map and game',()=>{
  const g=W.terrainGeometry(W.terr,W.box),p=g.attributes.position,index=g.index.array;
  const samples=[];
  for(let i=0;i<index.length;i+=3){
    const k=index[i],x=p.getX(k),z=p.getZ(k);
    if(x< -106||x> -70||z< -568||z> -484)continue;
    const q=Array.from(index.subarray(i,i+3),j=>[p.getX(j),p.getY(j),p.getZ(j)]);
    const [X,Y,Z]=q[0].map((y,i)=>(y+q[1][i]+q[2][i])/3);
    if(!W.terr.porches.some(t=>X>t.x0&&X<t.x0+12&&Z>t.z0&&Z<t.z0+24))continue;
    near(ground(X,Z),Y);
    samples.push([X,Y,Z]);
    for(const [a,,b] of q)assert.ok(within(a,b));
  }
  g.dispose();
  assert.equal(samples.length,1728);
  for(const i of [575,576,598,599]){
    const r=W.roads[i];
    for(let d=0;d<r.len;d+=.125){
      const [x,z,u,v]=W.at(r,d);
      if(x< -110||x> -68)continue;
      for(const k of [-r.w/2,0,r.w/2]){
        const a=x-v*k,b=z+u*k;
        assert.equal(ground(a,b),grid(a,b));
      }
    }
  }
  try{
    restoreMap(structuredClone(map));
    for(const [x,y,z] of samples)near(ground(x,z),y);
  }finally{W.setData(data);W.prepRoads()}
});
