import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {breezeBasin,breezeMap,breezePools,breezeBlocked,breezeLift,breezePlants,makeBreezePools} from '../breeze-pools.js';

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
  assert.equal(nv,start+8); // The last polygon continues the water below the bridge.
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

test('The crossing and its two approaches are clear of posts and continuous underfoot',()=>{
  const clearance=([x,z])=>Math.min(...walls.map(([a,b,c,d])=>{
    const t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)));
    return Math.hypot(x-a-(c-a)*t,z-b-(d-b)*t);
  }));
  const path=[[-1136.3,518.46],[-1119.65-10.74*Math.cos(.29),513.5+10.74*Math.sin(.29)],
    [-1119.65+10.74*Math.cos(.29),513.5-10.74*Math.sin(.29)],[-1103.09,508.95]];
  let last=height(...path[0]);
  for(const [i,[x,z]] of path.slice(1).entries()){
    const [a,b]=path[i];
    for(let j=0;j<=110;j++){
      const q=[a+(x-a)*j/110,b+(z-b)*j/110];
      assert.ok(clearance(q)>.83);
      const h=height(...q);
      assert.ok(Math.abs(last-h)<.19);
      if(i===1)assert.ok(Math.abs(h-27.76)<.01);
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

test('the finer terrain stays inside 祈福新邨, with the same height in rendering and riding',()=>{
  const {garden}=W.terr,estate=W.pts(data.estate[0]);
  const g=W.terrainGeometry(W.terr,W.box),p=g.attributes.position,idx=g.index.array;
  const first=p.count-1-garden.vertices;
  let samples=0,covered=0;
  for(let i=0;i<idx.length;i+=3){
    if(idx[i]<first||idx[i]===p.count-1)continue;
    let x=0,y=0,z=0;
    for(const k of idx.subarray(i,i+3)){
      assert.ok(k>=first&&k<p.count-1);
      x+=p.getX(k);y+=p.getY(k);z+=p.getZ(k);
      assert.ok(W.inside(estate,p.getX(k),p.getZ(k)));
    }
    assert.ok(Math.abs(W.ground(x/3,z/3)-y/3)<.000005);
    samples++;
    if(breezePools.slice(1,3).some(q=>W.inside(q,x/3,z/3))){
      assert.ok(y/3<27.33);
      covered++;
    }
  }
  assert.equal(samples,2*48*96);
  assert.ok(covered>1000);
  g.dispose();
  // Include both kerbs and the full depth of the club bays.
  const r=W.roads[20];
  for(let d=655;d<820;d+=.2){
    const [x,z,u,v]=W.at(r,d);
    for(let t=-9.7;t<=9.7;t+=.25)assert.equal(garden.offset(x+t*v,z-t*u),0);
  }
  for(let i=1118;i<=1123;i++){
    const ring=W.pts(data.buildings[i][4]);
    for(const [j,[x,z]] of ring.entries()){
      const [a,b]=ring[(j+1)%ring.length];
      for(let t=0;t<1;t+=.01)assert.equal(garden.offset(x+(a-x)*t,z+(b-z)*t),0);
    }
  }
});

test('the two basins meet under the deck and the brick walk clears the hillside',()=>{
  const {P,nv}=mesh.yueWater;
  for(let i=breezePools[0].length;i<nv;i++){
    if(i>=nv-8||i<nv-8-breezePools[3].length)assert.ok(Math.abs(P[3*i+1]-27.37)<.00001);
  }
  const {walk,paving}=breezeMap;
  for(const [i,point] of paving.entries()){
    const [a,b,w]=walk[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const n=Math.ceil(len/1.42);
    if(i)assert.deepEqual(point(0,w),paving[i-1](1,w));
    for(let k=0;k<n;k++){
      const g=(u,v)=>W.ground(...point((k+u)/n,v));
      const A=g(0,-w),B=g(1,-w),C=g(1,w),E=g(0,w);
      for(let u=0;u<=1;u+=.0625){
        assert.ok(Math.abs(g(u,-w)-g(u,w))<.06*2*w);
        assert.ok(Math.abs(g(u,0)-g(u+.025,0))<.11*len*.025/n);
        for(let v=0;v<=1;v+=.0625){
          const h=A*(1-Math.max(u,v))+C*Math.min(u,v)+Math.max(0,u-v)*B+Math.max(0,v-u)*E;
          assert.ok(h+.13>g(u,2*w*v-w)+.015);
        }
      }
    }
  }
});

test('both travel lines on the west walk clear the stair rails and trees',()=>{
  for(const point of breezeMap.paving)for(const v of [-.65,.65])for(let i=0;i<=64;i++){
    const [x,z]=point(i/64,v);
    for(const [a,b,c,d] of walls){
      const t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)));
      assert.ok(Math.hypot(x-a-(c-a)*t,z-b-(d-b)*t)>.62,[x,z,a,b,c,d].join());
    }
    for(const p of plants)if(p.k!==2)assert.ok(Math.hypot(x-p.x,z-p.z)>1.1);
  }
});
