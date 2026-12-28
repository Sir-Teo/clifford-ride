import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {shanSites,shanWalks} from '../shan-site.js';
import {shanGardens,shanBlocked,shanLift} from '../shan-gardens.js';
import {northDoorWalk,northDoorLift} from '../shan-north-doors.js';
import {northRuns,makeShanNorth} from '../shan-north.js';
import {shanBays} from '../shan-parking.js';
import {hupanEnv} from '../hupan-kit.js';
import {yuePoint,yueApproach,fitYue} from '../yue-site.js';
import {shanFront,shanWalls,compactShanFronts} from '../shan-fronts.js';
import {towerIndex,towerWall} from '../compact-towers.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),district=W.pts(data.zones[4][3]);
const sites=shanSites.filter(s=>['w1','w2','court'].includes(s.row));
const fitted=sites.map(s=>fitYue(s,W.ground));
const match=towerIndex(W.D);
function draw(sites,compact){
  const blocks=roofs.slice(),parts=[],mesh={},walls=[];
  const env={D:{shan:{sites}},ground:W.ground,lin:W.lin,rng:W.rng,mats:{},walls,
    box:(...a)=>parts.push(a),buf:k=>mesh[k]??=new W.Buf()};
  if(compact)compactShanFronts(env,blocks);
  else for(const site of sites){
    const s=fitYue(site,W.ground),local=hupanEnv(env,s);
    shanWalls(s)(local,s);
    shanFront(local,s);
  }
  return {blocks,parts,mesh,walls,mats:env.mats};
}
const full=draw(sites,false),compact=draw(sites,true);
const gap=(x,z)=>Math.min(...full.walls.map(e=>seg(x,z,e.slice(0,2),e.slice(2))[0]));

test('All 44 山泉居 shells now step back at the sixth slab, including both northern rows and the court',()=>{
  const all=draw(shanSites,true);
  assert.equal(all.blocks.filter((b,i)=>b!==roofs[i]).length,44);
  const rows=compact.blocks.flatMap((b,i)=>b===roofs[i]?[]:[i]);
  assert.deepEqual(rows.map(i=>match(compact.blocks[i]).s.source),[null,5430,5434,5435,5436,5448]);
  assert.deepEqual(sites.filter(s=>s.northDoor).map(s=>s.index),[2,3]);
  assert.equal(fitted.filter(s=>s.glazed).length,4);
  assert.deepEqual(Object.keys(compact.mats),['yueGuard']);
  assert.equal(compact.mats.yueGuard.map,null);
  for(const [i,j] of rows.entries()){
    const record=compact.blocks[j],s=fitted[i];
    assert.equal(record.p,roofs[j].p);
    assert.equal(record.lo,s.base);
    assert.equal(record.floors,7);
    assert.ok(Math.abs(record.top-s.base-17.76)<1e-8);
    const {uv}=towerWall(match(record),record,0,1,1,record.lo-.2,record.lo);
    assert.ok(Math.abs(uv[2][1]-6)<1e-8);
  }
  assert.deepEqual(full.walls,compact.walls);
  assert.equal(full.mesh.dquPane.nv,2*6*2*3*4);
  for(const {parts} of [compact,full]){
    const fans=parts.filter(p=>p[4]===.384&&p[5]===.532);
    assert.equal(fans.length,5);
    const posts=parts.filter(p=>p[4]===.075&&p[5]===2.257);
    assert.equal(posts.length,4);
    // Short supports finish in the underside of the vented cap.
    const vents=parts.filter(p=>p[4]===.046&&p[6]===.046&&p[5]>.1);
    assert.equal(vents.length,4);
    for(const p of vents)assert.ok(p[2]+p[5]-posts[0][2]<2.818);
    const deck=parts.find(p=>p[5]===.062&&Math.abs(p[4]-4.867)<.001);
    for(const [,x,y,z] of posts){
      assert.ok(Math.abs(deck[2]+deck[5]-y)<1e-8&&y>W.ground(x,z));
      assert.ok(gap(x,z)>.5&&z>24&&z<30&&x> -1208);
    }
    const pulls=parts.filter(p=>p[4]===.034&&p[5]===.66);
    assert.equal(pulls.length,4);
    assert.equal(pulls.filter(p=>p[3]< -17.7).length,parts===compact.parts?4:0);
  }
});

test('All six rings and new meshes stay inside the estate and 山泉居',()=>{
  const check=(x,y,z)=>{
    assert.ok(Number.isFinite(y)&&x< -1200&&W.inside(estate,x,z)&&W.inside(district,x,z),[x,y,z].join());
    assert.ok(W.roadGap(x,z)>1.1);
  };
  for(const s of sites)for(const [x,z] of s.p)check(x,0,z);
  for(const {parts,mesh} of [compact,full]){
    for(const [,x,y,z,w,h,d,,t=0] of parts){
      assert.ok([w,h,d].every(q=>q>0&&Number.isFinite(q)));
      for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
        check(x+u*Math.cos(t)+v*Math.sin(t),y,z-u*Math.sin(t)+v*Math.cos(t));
    }
    for(const {P,U,I,nv,ni} of Object.values(mesh)){
      for(let i=0;i<nv;i++){
        check(P[i*3],P[i*3+1],P[i*3+2]);
        assert.ok(Number.isFinite(U[i*2])&&Number.isFinite(U[i*2+1]));
      }
      for(let i=0;i<ni;i++)assert.ok(I[i]<nv);
    }
    const vertices=parts.length*24+Object.values(mesh).reduce((n,b)=>n+b.nv,0);
    assert.ok(vertices<(mesh===compact.mesh?71000:29000));
  }
});

test('The two north approaches meet the rear walk, keep every triangle above grade and support both tyres',()=>{
  const rear=northRuns[1].edge;
  for(const s of fitted.filter(s=>s.northDoor)){
    const rows=northDoorWalk(s,W.ground),{y0}=yueApproach({...s,entry:-1},W.ground);
    for(const [i,[x,y,z]] of rows[0].entries()){
      assert.ok(Math.abs(y-y0-s.base)<1e-8);
      const [X,Z]=yuePoint(s,[-1.37,-.99,0,.99,1.37][i],-s.sill);
      assert.ok(Math.hypot(x-X,z-Z)<1e-8);
    }
    for(const [i,[x,y,z]] of rows.at(-1).entries()){
      if(s.source===5430)assert.equal(z,-25.67);
      else assert.deepEqual([x,z],rear[8+i].offset[3]);
      assert.ok(Math.abs(y-W.ground(x,z)-.16)<1e-8);
    }
    for(let i=1;i<rows.length;i++)for(let j=1;j<5;j++){
      const A=rows[i-1][j-1],B=rows[i-1][j],C=rows[i][j],D=rows[i][j-1];
      for(const [a,b,c] of [[A,B,C],[A,C,D]]){
        const [u,h,v]=b.map((t,j)=>t-a[j]),[U,H,V]=c.map((t,j)=>t-a[j]);
        const det=v*U-u*V;
        assert.ok(det>.24&&Math.hypot(h*V-v*H,u*H-h*U)/det<.113);
        for(let r=0;r<=1;r+=.25)for(let t=0;t<=1-r;t+=.25){
          const [x,y,z]=a.map((q,i)=>q+r*(b[i]-q)+t*(c[i]-q));
          const lift=y-W.ground(x,z);
          assert.ok(lift>.15&&lift<.55);
          assert.ok(Math.abs(lift-northDoorLift(x,z,shanSites,W.ground))<1e-7);
          assert.ok(Math.abs(lift-shanLift(x,z,shanSites,W.ground))<.0025);
          assert.ok(gap(x,z)>1.5);
        }
      }
    }
  }
});

test('The existing public paths stay open, including the old southern doors and the path to the star court',()=>{
  const beds=shanGardens(shanSites,W.roads,W.D.items);
  assert.equal(beds.length,1620);
  const original=[-12141,-219,1,100],moved=[-12184,-219,1,100];
  const count=(items,row)=>items.filter(a=>a.join()===row.join()).length;
  assert.equal(count(data.items,original),1);
  assert.equal(count(W.D.items,original),0);
  assert.equal(count(W.D.items,moved),1);
  const shade=makeShanNorth({ground:W.ground,mats:{},walls:[],lin:W.lin,
    buf:()=>new W.Buf(),box:()=>{}});
  const trees=[...beds,...shade,...W.D.items.map(([X,Z,k,r])=>({x:X/10,z:Z/10,k,s:r/100}))
    .filter(t=>t.k<3&&!shanBlocked(t,shanSites))];
  for(const s of fitted){
    for(let v=s.sill;v<s.reach;v+=.1)assert.ok(gap(...yuePoint(s,0,s.entry*v))>1.48);
    if(!s.northDoor)continue;
    const p=northDoorWalk(s,W.ground).map(row=>[row[2][0],row[2][2]]);
    const d=(x,z)=>Math.min(...p.slice(1).map((b,i)=>seg(x,z,p[i],b)[0]));
    for(const t of trees){
      if(t.z> -15||t.z< -35||Math.abs(t.x-s.x)>13)continue;
      const margin=t.k===2?t.s:t.k===1?3.11*t.s:.49*t.s;
      assert.ok(d(t.x,t.z)>1.44+margin,[t.x,t.z].join());
    }
    for(const [x,z] of shanBays())assert.ok(d(x/10,z/10)>3.7);
  }
  for(const {p} of northRuns)for(const [x,z] of p)assert.ok(gap(x,z)>3);
  const w=shanWalks.find(w=>w.up==='w1');
  for(let x=w.x;x<w.kerb(w.z);x+=.1)assert.ok(gap(x,w.z)>3);
});

test('The court apartment has three lights per upper bay and laundry on the east fifth-floor balcony',async()=>{
  const {courtFace,courtWindows}=await import('../shan-court-windows.js');
  const {shanTerrace}=await import('../shan-terrace.js');
  const {yueCrescents}=await import('../yue-crescent.js');
  const s=fitted.find(s=>s.source===5448);
  assert.deepEqual(shanSites.filter(t=>courtFace(t,-1)).map(t=>t.source),[5448]);
  assert.ok(!courtFace(s,1));
  for(const compact of [true,false]){
    const panels=[];
    const local={quad:(m,q,c)=>panels.push({m,q,c}),block(){},windowBay(){},mats:{},rng:W.rng};
    courtWindows(local,s,compact);
    const wash=panels.filter(t=>t.m==='cloth');
    assert.equal(wash.length,10);
    assert.equal(new Set(wash.map(t=>t.c)).size,5);
    for(const {q} of wash)for(const [u,y,v] of q){
      assert.ok(u>2.8&&u<5.39&&y>4*2.96+1&&y<5*2.96-.2);
      const delta=-v-s.depth/2-s.reachBack+1.39*(u/s.bow)**2;
      assert.ok(compact?delta>.12&&delta<.25:delta>-.51&&delta<-.38);
    }
    if(!compact)yueCrescents(local,s);
    shanTerrace(local,s);
    const glass=panels.filter(t=>t.m==='dquPane'&&t.q[0][2]<-9);
    for(const j of [5,6]){
      const level=glass.filter(t=>Math.abs(t.q[0][1]-j*2.96)<.08);
      assert.equal(level.length,6);
      for(const side of [-1,1]){
        const bays=level.filter(t=>t.q[0][0]*side>0);
        assert.equal(bays.length,3);
        for(const {q} of bays){
          assert.ok(Math.abs(q[0][0]-q[1][0]-(s.bow-1.59)/3)<1e-6);
          for(const [u,,v] of q){
            assert.ok(side*u>=1.59-1e-6);
            const [x,z]=yuePoint(s,u,v);
            assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z));
          }
        }
      }
    }
  }
});
