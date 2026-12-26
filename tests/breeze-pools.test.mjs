import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {breezeBasin,breezePools,breezeBlocked,breezeLift,breezePlants,makeBreezePools} from '../breeze-pools.js';

W.setData(data);
W.prepRoads();
assert.ok(W.D.breeze);
const mesh={},walls=[],parts=[];
const plants=makeBreezePools({ground:W.ground,lin:W.lin,mats:{},walls,
  buf:m=>mesh[m]??=new W.Buf(),
  box:(m,x,y,z,w,h,d)=>parts.push([x,y,z,w,h,d]),
  cyl:(m,x,y,z,r,h)=>parts.push([x,y,z,r,h,r])});
const height=(x,z)=>W.ground(x,z)+breezeLift(x,z,W.ground);

test('The mapped 迎风阁 pool is preserved and all garden basins clear the terrain',()=>{
  assert.deepEqual(breezePools[0],W.pts(data.areas[143][1]));
  const {P,nv}=mesh.yueWater;
  let start=0;
  for(const p of breezePools){
    const h=P[3*start+1];
    for(const [i,[x,z]] of p.entries()){
      const [u,v]=p[(i+1)%p.length];
      assert.equal(P[3*(start+i)+1],h);
      for(let j=0;j<24;j++){
        const X=x+(u-x)*j/24,Z=z+(v-z)*j/24;
        assert.ok(h>W.ground(X,Z)+.035);
        assert.ok(height(X,Z)>h+.31);
      }
    }
    const X=p.map(a=>a[0]),Z=p.map(a=>a[1]);
    for(let x=Math.min(...X);x<=Math.max(...X);x+=.92)
      for(let z=Math.min(...Z);z<=Math.max(...Z);z+=.92)
        if(W.inside(p,x,z))assert.ok(W.ground(x,z)+.035<h);
    start+=p.length;
  }
  assert.equal(nv,start);
  for(const b of Object.values(mesh))for(let j=0;j<b.nv;j++){
    const [x,y,z]=b.P.subarray(3*j,3*j+3);
    assert.ok([x,y,z].every(Number.isFinite));
    if(b.N[4*j+1]>110)assert.ok(y>W.ground(x,z)+.008);
  }
  assert.ok(parts.every(q=>q.every(Number.isFinite)&&Math.min(...q.slice(3))>0));
});

test('Grading leaves the plinths, roadways, entrance monuments and adjacent crescent alone',()=>{
  const points=[];
  for(const id of [14,20]){
    const r=W.roads[id],w=r.w/2+2.1*r.s;
    for(let d=0;d<r.len;d+=.54){
      const [x,z,u,v]=W.at(r,d);
      if(x< -1300||x> -890||z<220||z>700)continue;
      for(const t of [-1,-.5,0,.5,1])points.push([x+t*v*w,z-t*u*w]);
    }
  }
  for(let i=1110;i<=1123;i++){
    const p=W.pts(data.buildings[i][4]);
    for(const [j,[x,z]] of p.entries()){
      const [u,v]=p[(j+1)%p.length];
      for(let t=0;t<1;t+=.025)points.push([x+(u-x)*t,z+(v-z)*t]);
    }
  }
  for(let z=441;z<=558;z+=2)
    for(let x=-1077;x<=-1024;x+=2)points.push([x,z]);
  for(let x=-1145;x<=-1070;x+=2)points.push([x,425],[x,430]);
  const initial=W.terr.H.slice();
  try{
    W.terr.H.set(data.terrain.h.map(h=>h/20));
    const old=points.map(p=>W.ground(...p));
    breezeBasin(W.terr,W.box);
    for(const [i,q] of points.entries()){
      assert.equal(W.ground(...q),old[i]);
      assert.equal(breezeLift(...q,W.ground),0);
    }
  }finally{W.terr.H.set(initial)}
});

test('The crossing and both sets of steps are clear of posts and continuous underfoot',()=>{
  const clearance=([x,z])=>Math.min(...walls.map(([a,b,c,d])=>{
    const t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)));
    return Math.hypot(x-a-(c-a)*t,z-b-(d-b)*t);
  }));
  const path=[[-1135.9,524.35],[-1118-10.74*Math.cos(.29),519+10.74*Math.sin(.29)],
    [-1118+10.74*Math.cos(.29),519-10.74*Math.sin(.29)],[-1099.7,516.18]];
  let last=height(...path[0]);
  for(const [i,[x,z]] of path.slice(1).entries()){
    const [a,b]=path[i];
    for(let j=0;j<=110;j++){
      const q=[a+(x-a)*j/110,b+(z-b)*j/110];
      assert.ok(clearance(q)>.83);
      const h=height(...q);
      assert.ok(Math.abs(last-h)<.19);
      if(i===1)assert.ok(Math.abs(h-31.89)<.01);
      last=h;
    }
  }
  for(const [x,z,u,v] of walls){
    assert.ok([x,z,u,v].every(Number.isFinite));
    assert.ok(W.roadGap(x,z)>3.2);
  }
});

test('Trees and shrubs leave paved paths and old cars and lamps unobstructed',()=>{
  assert.deepEqual(plants,breezePlants());
  for(const {x,z,y} of plants){
    assert.ok(!breezePools.some(p=>W.inside(p,x,z)));
    assert.ok(W.roadGap(x,z)>3.15);
    if(y)assert.ok(y>height(x,z)&&y-height(x,z)<.65);
    else assert.equal(breezeLift(x,z,W.ground),0);
  }
  for(const [u,v,k] of data.items){
    const x=u/10,z=v/10;
    if(k>=3){
      assert.ok(!breezeBlocked({x,z,k}));
      assert.equal(breezeLift(x,z,W.ground),0);
    }else if(breezeLift(x,z,W.ground)>.025)assert.ok(breezeBlocked({x,z,k}));
  }
});
