import {qingyiShade} from '../qingyi-shade.js';
import {clearance} from '../qinglu-canopy.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {qingyiSite} from '../qingyi-site.js';
import {planDiewuDoors} from '../diewu-doors.js';
import {qingyiPadStreet,qingyiPaths,qingyiBayBlocked} from '../qingyi-lanes.js';
import {qingluDoors} from '../qinglu-doors.js';

const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
W.setData(data);
W.prepRoads();
const tops=data.buildings.map(b=>{
  const p=W.pts(b[4]),qingyi=qingyiSite(b,W.roads);
  if(!qingyi)return {p};
  if(p.reduce((sum,[x,z],k)=>{
    const [X,Z]=p[(k+1)%p.length];
    return sum+x*Z-X*z;
  },0)>0)p.reverse();
  let hi=-Infinity;
  for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],n=Math.ceil(Math.hypot(X-x,Z-z)/2);
    for(let j=0;j<n;j++)hi=Math.max(hi,W.ground(x+(X-x)*j/n,z+(Z-z)*j/n));
  }
  return {p,qingyi,lo:hi+.25};
});
planDiewuDoors(tops,{ground:W.ground,roadGap:W.roadGap,items:data.items});
const chosen=tops.filter(t=>t.walkup);

const quads=[];
const buf=m=>({quad:(a,b,c,d,n,uv)=>quads.push({m,points:[a,b,c,d],n,uv})});
const env={ground:W.ground,roadGap:W.roadGap,roads:W.roads,buf,items:data.items};
const before=JSON.stringify(W.roads);
const blocked=qingyiPaths(tops,env);

test('each of 163 stone approaches reaches its own passage, with no break at the pad',()=>{
  const key=p=>p.map(v=>v.toFixed(5)).join(',');
  const edges=new Map(quads.map(({points:[a,b,c,d]})=>[key(a)+key(b),[d,c]]));
  const pads=[];
  qingluDoors(chosen,{ground:W.ground,box:()=>{},plates:new Map(),
    buf:m=>({quad:(a,b,c,d)=>{if(m==='pave')pads.push(key(d)+key(c))}})});
  assert.equal(chosen.length,163);
  for(const {walkup:e,qingyi:{lane,address}} of chosen){
    const point=s=>{
      const x=e.x+s*.94*e.dx+e.depth*e.nx,z=e.z+s*.94*e.dz+e.depth*e.nz;
      return [x,W.ground(x,z)+.055,z];
    };
    let edge=key(point(1))+key(point(-1));
    assert.ok(pads.includes(edge),address);
    let last,count=0;
    while(edges.has(edge)){
      last=edges.get(edge);
      edge=key(last[0])+key(last[1]);
      assert.ok(++count<60);
    }
    assert.ok(last,address);
    // Compare the contact grid with both sides of the actual paving,
    // including the pad drawn by qingluDoors rather than qingyiPaths.
    const length=Math.hypot((last[0][0]+last[1][0])/2-e.x,(last[0][2]+last[1][2])/2-e.z);
    const hit=(d,u)=>qingyiPadStreet(W.roads,e.x+d*e.nx+u*e.dx,e.z+d*e.nz+u*e.dz);
    assert.equal(hit(2,0),lane.street);
    for(let d=1.38;d<length;d+=.19){
      assert.ok(hit(d,-.939)&&hit(d,0)&&hit(d,.939),[address,d].join());
    }
    assert.ok(!hit(1.36,0)&&!hit(2,.95)&&!hit(2,-.95),address);
    const [[x,z],[u,v]]=lane.path;
    for(const [X,,Z] of last)assert.ok(X>x&&X<u&&
      Math.abs(Z-z-(X-x)*(v-z)/(u-x))<lane.width/2,address);
  }
});

test('paving faces upward, follows terrain and stays outside all building shells',()=>{
  const shells=tops.filter(t=>t.p.some(([x,z])=>x> -490&&x< -130&&z> -610&&z<95));
  assert.ok(quads.length<6200);
  assert.ok(quads.some(q=>q.m==='lane'));
  for(const {points,n,uv} of quads){
    assert.ok(uv.flat().every(Number.isFinite));
    const [a,b,c]=points;
    assert.deepEqual(n,[0,1,0]);
    assert.ok((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0);
    const mid=(a,b)=>a.map((v,k)=>(v+b[k])/2);
    for(const [x,y,z] of [...points,mid(a,c),...points.map((p,i)=>mid(p,points[(i+1)%4]))]){
      const gap=y-W.ground(x,z);
      assert.ok(gap>.02&&gap<.13);
      assert.ok(!shells.some(t=>W.inside(t.p,x,z)));
    }
  }
});

test('private lanes retain the original road graph and clear conflicting bays and props',()=>{
  assert.equal(JSON.stringify(W.roads),before);
  const bays=data.bays.filter(([x,z,s])=>qingyiBayBlocked(x/10,z/10,s/100));
  assert.equal(bays.length,9);
  const cleared=data.items.filter(([x,z,k])=>blocked({x:x/10,z:z/10,k}));
  assert.deepEqual([0,1,2,3,4].map(k=>cleared.filter(o=>o[2]===k).length),[79,14,123,0,12]);
  assert.ok(!blocked({x:0,z:0,k:4}));
  const count=quads.length;
  const empty=qingyiPaths([],env);
  assert.equal(quads.length,count);
  assert.ok(!empty({x:0,z:0,k:4}));
});

test('二街 and 三街 keep every trunk clear of the tiled approaches and private lanes',()=>{
  const trees=qingyiShade();
  const fronts=chosen.filter(t=>/^青怡[二三]街$/.test(t.qingyi.street));
  assert.equal(fronts.length,39);
  assert.equal(trees.length,40);
  assert.equal(trees.filter(t=>t.z< -60).length,23);
  for(const [i,t] of trees.entries()){
    const {x,z}=t;
    assert.equal(t.k,0);
    assert.ok([t.s,t.azimuth,t.stretch,...t.c].every(Number.isFinite));
    assert.ok(trees.slice(0,i).every(p=>Math.hypot(p.x-x,p.z-z)>7.7));
    assert.ok(W.roadGap(x,z)>3);
    for(const {p,walkup:e} of fronts){
      assert.ok(clearance(p,x,z)>4.5);
      const u=x-e.x,v=z-e.z;
      if(Math.hypot(u,v)<14)assert.ok(Math.abs(u*e.dx+v*e.dz)>2.4);
    }
    for(const {points} of quads){
      if(Math.abs(points[0][0]-x)>5||Math.abs(points[0][2]-z)>5)continue;
      assert.ok(clearance(points.map(([x,,z])=>[x,z]),x,z)>.89);
    }
  }
});
