import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {hujingPoint} from '../hujing-site.js';
import {hujingGate,hujingLift,makeHujingGardens} from '../hujing-gardens.js';

W.setData(data);
W.prepRoads();
const {sites}=W.D.hujing;
const close=(a,b,tolerance=.0001)=>assert.ok(Math.abs(a-b)<tolerance,a+' vs '+b);
const lift=(x,z)=>hujingLift(x,z,sites,W.ground);
const height=(x,z)=>W.ground(x,z)+lift(x,z);
const walls=[],faces={},mats={hujingTile:{},yueGuard:{}};
const plants=makeHujingGardens({
  ground:W.ground,lin:W.lin,rng:W.rng,mats,walls,
  buf(m){return {quad(a,b,c,d,n,uv,col){
    (faces[m]??=[]).push([a,b,c,d]);
    if(![...a,...b,...c,...d,...n,...uv.flat(),...col].every(Number.isFinite))
      throw new Error('Non-finite '+m+' panel');
  }}},
  cv:()=>[{},{fillRect(){},strokeRect(){},fillText(){}}],tx:()=>null
},sites);

test('both sides retain a clear centre gate between solid walls and open leaves',()=>{
  assert.equal(sites.length,366);
  assert.equal(faces.hujingPlaque.length,2*sites.length);
  assert.ok(walls.every(w=>w.length===4&&w.every(Number.isFinite)));
  assert.ok(Object.values(faces).reduce((sum,b)=>sum+2*b.length,0)<150000);
  for(const s of sites){
    const {v,half,reach}=hujingGate(s);
    const point=(u,t)=>hujingPoint(s,u,t);
    const near=walls.filter(([x,z,X,Z])=>Math.abs((x+X)/2-s.x)<s.width&&Math.abs((z+Z)/2-s.z)<15);
    const gap=(u,t)=>Math.min(...near.map(([x,z,X,Z])=>seg(...point(u,t),[x,z],[X,Z])[0]));
    assert.ok(v<=9.55&&v>8.22&&reach>v);
    for(const sign of [-1,1]){
      close(gap(sign*(half+.5),v),0);
      close(gap(sign*(s.width/2-.14),v),0);
    }
    for(let i=0;i<=10;i++)assert.ok(gap(0,8.22+(reach-8.22)*i/10)>.85,'gate '+s.index);
    close(W.roadGap(...point(0,reach)),s.road===647?2.1:0,.025);
  }
});

test('thresholds descend to the kerb or raised pavement without leaking onto the lane',()=>{
  for(const s of sites){
    const {v,reach}=hujingGate(s);
    const point=(u,z)=>hujingPoint(s,u,z);
    close(height(...point(0,8.22)),s.base,.012);
    close(lift(...point(0,reach)),s.road===647?.26:.13,.004);
    close(lift(...point(3,(v+s.kerb(3)-(s.road===647?2.1:0))/2)),.07);
    close(lift(...point(0,reach+.05)),0);
    close(lift(...point(0,8.16)),0);
    let last=height(...point(0,8.22));
    for(let i=1;i<=60;i++){
      const p=point(0,8.22+(reach-8.22)*i/60);
      assert.ok(lift(...p)>.07);
      const y=height(...p);
      assert.ok(Math.abs(y-last)<.095,'surface jump at '+s.index);
      last=y;
    }
  }
});

test('bicycle contact follows the actual paving triangles and smooths the stair risers',()=>{
  let treads=0;
  for(const p of faces.pave){
    const step=p[0][1]===p[1][1]&&p[2][1]===p[3][1];
    if(step)treads++;
    for(const ids of [[0,1,2],[0,2,3]]){
      const [x,y,z]=[0,1,2].map(a=>ids.reduce((sum,j)=>sum+p[j][a],0)/3);
      close(height(x,z),y,step?.114:.0002);
    }
  }
  assert.ok(treads>sites.length);
});

test('garden foliage stays behind the fence and outside the access path and apartment footprint',()=>{
  assert.ok(plants.length>sites.length*2);
  for(const {x,y,z,k,s} of plants){
    assert.ok(k===2&&s>0&&y>W.ground(x,z));
    const site=sites.find(t=>Math.abs(x-t.x)<=t.width/2&&Math.abs(z-t.z-9*t.side)<1);
    assert.ok(site&&!W.inside(site.p,x,z));
    const u=x-site.x,v=site.side*(z-site.z-u*site.slope);
    assert.ok(v+s<hujingGate(site).v&&Math.abs(u)-s>1.4);
  }
});

test('one low screen closes each end of a paired service court',()=>{
  const spans=walls.filter(([x,z,X,Z])=>Math.abs(x-X)<.001&&Math.abs(Math.abs(z-Z)-3.5)<.001);
  assert.equal(spans.length,170);
  for(const s of sites.filter(s=>s.side>0)){
    for(const [side,end] of [[-1,s.first],[1,s.last]]){
      const [x,z]=hujingPoint(s,side*(s.width/2-.104),0);
      const count=spans.filter(([u,v,U,V])=>Math.hypot(u-x,v-z+3.5,U-x,V-z)<.001).length;
      assert.equal(count,end?1:0);
    }
  }
});
