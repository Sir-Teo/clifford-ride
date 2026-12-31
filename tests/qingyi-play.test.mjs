import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {qingyiPlay,gardenPlayLift,playTrees} from '../qingyi-play.js';

import {estateWalkers} from '../estate-life.js';
import {positionOnPath} from '../campus-life.js';

W.setData(data);
W.prepRoads();
const ring=W.pts(data.estate[0]),district=W.pts(data.zones[6][3]);
const bs={},solids=[],spans=[],points=[],posts=[];
const V=(x,y,z)=>new T.Vector3(x,y,z);
const record=(_,x,y,z)=>points.push([x,y,z]);
const model={...W,V,buf:k=>bs[k]??=new W.Buf(),solid:(...t)=>solids.push(t),
  box:record,cyl:(m,x,y,z,r,h,c,n)=>{
    record(m,x,y,z);
    if(r<.08)posts.push({r,n});
  },ball:record,beam:(m,a,b,w,h,c)=>spans.push({a,b,w,h,c})};
qingyiPlay({...model,D:{...W.D,avenuePalms:false}});
assert.equal(points.length,0);
qingyiPlay(model);

test('the tower keeps its posts, collars and stair uprights within 5.2 mm of round',()=>{
  assert.equal(posts.length,40);
  let triangles=0;
  for(const {r,n} of posts){
    assert.ok(r*(1-Math.cos(Math.PI/n))<.0052);
    triangles+=4*n; // side walls and two closed caps
  }
  assert.ok(triangles<=1136);
});

test('the tower, fencing and all fitted trees stay in Qifu and off the buildings',()=>{
  assert.equal(playTrees().length,10);
  const roofs=[409,422,424].map(i=>W.pts(data.buildings[i][4]));
  for(const {x,z,c,azimuth,stretch} of playTrees()){
    assert.deepEqual(c.length,3);
    assert.ok(Number.isFinite(azimuth+stretch)&&gardenPlayLift(x,z)===0);
    assert.ok(W.inside(district,x,z));
    for(const [a,b,w,d,t=0] of solids){
      const u=(x-a)*Math.cos(t)-(z-b)*Math.sin(t),v=(z-b)*Math.cos(t)+(x-a)*Math.sin(t);
      assert.ok(Math.hypot(Math.max(Math.abs(u)-w/2,0),Math.max(Math.abs(v)-d/2,0))>.62);
    }
    points.push([x,W.ground(x,z),z]);
  }
  const vertices=[...points];
  for(const {a,b} of spans)vertices.push(a.toArray(),b.toArray());
  for(const b of Object.values(bs))for(let j=0;j<b.nv;j++)vertices.push(b.P.subarray(j*3,j*3+3));
  for(const [x,y,z] of vertices){
    assert.ok(Number.isFinite(x+y+z)&&W.inside(ring,x,z));
    assert.ok(roofs.every(p=>!W.inside(p,x,z)));
    assert.ok(W.roadGap(x,z)>5);
  }
  const m=bs.metal;
  let crown=0;
  for(let i=0;i<m.nv;i++)if(m.P[3*i+1]>W.ground(-184.53,-288.16)+2.5)crown++;
  assert.equal(crown,24*8+2);
});

test('the yellow crown closes at a single peak with no seams or internal faces',()=>{
  const {P,N,I,ni}=bs.metal,edges=new Map(),tips=new Set();
  const h=W.ground(-184.53,-288.16)+.071;
  let count=0;
  for(let i=0;i<ni;i+=3){
    const tri=I.subarray(i,i+3);
    if(P[3*tri[0]+1]<h+2.5)continue;
    const points=Array.from(tri,j=>new T.Vector3().fromArray(P,3*j));
    const [a,b,c]=points;
    const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    for(let j=0;j<3;j++){
      const p=points[j],q=points[(j+1)%3];
      if(p.y>h+3.26)tips.add(tri[j]);
      assert.ok(n.dot(new T.Vector3().fromArray(N,4*tri[j]))>100);
      const edge=[p.toArray().join(),q.toArray().join()].sort().join('/');
      edges.set(edge,(edges.get(edge)||0)+1);
    }
    count++;
  }
  assert.equal(count,336);
  assert.equal(tips.size,1);
  for(const [edge,n] of edges)assert.equal(n,2,edge);
});

test('the yellow cap has a closed underside all the way to the centre',()=>{
  const {P,I,N,ni}=bs.metal;
  const x=-184.53,z=-288.16,h=W.ground(x,z)+gardenPlayLift(x,z)+2.53;
  let area=0,count=0;
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=Array.from(I.subarray(i,i+3),k=>new T.Vector3().fromArray(P,k*3));
    if(![a,b,c].every(v=>Math.abs(v.y-h)<.00001))continue;
    assert.equal(N[4*I[i]+1],-127);
    area-=b.sub(a).cross(c.sub(a)).y/2;
    count++;
  }
  assert.equal(count,24);
  assert.ok(Math.abs(area-12*1.025**2*Math.sin(Math.PI/12))<.0001);
});

test('the pale pad follows the lawn and the metal slide runs down to the north',()=>{
  const p=bs.pave;
  for(let i=0;i<4*80;i++){
    const [x,y,z]=p.P.subarray(3*i,3*i+3);
    assert.ok(Math.abs(y-W.ground(x,z)-gardenPlayLift(x,z))<.00001);
    assert.equal(gardenPlayLift(x,z),.071);
  }
  assert.equal(gardenPlayLift(-180.56,-283.42),0);
  assert.equal(gardenPlayLift(-188.59,-288.16),0);
  const m=bs.metal,edges=new Map(),bed=new Map();
  const point=i=>Array.from(m.P.subarray(3*i,3*i+3));
  for(let i=0;i<m.ni;i+=3){
    const tri=Array.from(m.I.subarray(i,i+3),point);
    if(!tri.every(([x,y,z])=>x< -180&&y<W.ground(x,z)+2))continue;
    const [a,b,c]=tri.map(p=>V(...p));
    const n=b.sub(a).cross(c.sub(a)).normalize();
    assert.ok(n.dot(new T.Vector3().fromArray(m.N,m.I[i]*4))>100);
    for(const [j,a] of tri.entries()){
      const b=tri[(j+1)%3],key=[a.join(),b.join()].sort().join('/');
      edges.set(key,(edges.get(key)||0)+1);
      const [x,y,z]=a;
      if(Math.abs(x+184.218)<.001)bed.set(z,y);
    }
  }
  assert.equal(edges.size,372);
  for(const [edge,n] of edges)assert.equal(n,2,edge);
  const sections=[...bed].sort(([a],[b])=>b-a);
  assert.equal(sections.length,9);
  for(const [i,[z,y]] of sections.entries()){
    if(i)assert.ok(y<sections[i-1][1]);
    assert.ok(y>W.ground(-184.53,z)+.19);
  }
  const [z,y]=sections.at(-1);
  assert.ok(y<W.ground(-184.53,z)+.31);
});

test('the curved rail joins the end pier and the forecourt and leaves all three parked bays clear',()=>{
  const fence=spans.filter(t=>t.w===.241);
  assert.equal(fence.length,11);
  assert.deepEqual([fence[0].a.x,fence[0].a.z],[-170.62,-293.2]);
  assert.deepEqual([fence.at(-1).b.x,fence.at(-1).b.z],[-176.53,-255.62]);
  for(let j=1;j<fence.length;j++)assert.deepEqual(fence[j-1].b,fence[j].a);
  for(const {a,b} of fence)for(let i=0;i<=24;i++){
    const {x,z}=a.clone().lerp(b,i/24);
    for(const X of [-174.5,-170.9,-167.3])
      assert.ok(Math.hypot(Math.max(Math.abs(x-X)-1.15,0),Math.max(Math.abs(z+257.9)-2.57,0))>.59);
  }
});

test('the west handrail faces the garden and the red rail faces the avenue',()=>{
  const rails=spans.filter(s=>s.w===.058&&s.h===.061);
  assert.deepEqual(rails.map(t=>t.c),['#ffc13b','#b3302e']);
  for(const [i,{a,b}] of rails.entries()){
    assert.equal(a.x,b.x);
    assert.equal(a.x< -184.53,!i);
    assert.ok(a.y>b.y&&a.z<b.z);
  }
});

test('the daytime pair stays on the mat and clear of the slide even when passing',()=>{
  const pair=d=>estateWalkers(d,c=>c).filter(o=>o.path.area==='qingyiPlay');
  assert.equal(pair({...W.D,qingyiBays:false}).length,0);
  assert.equal(pair({...W.D,avenuePalms:false}).length,0);
  const group=pair(W.D);
  assert.equal(group.length,2);
  const [adult,child]=group.map(o=>o.path);
  assert.ok(group.every(o=>o.path.day&&o.path.dry));
  function check(x,z,lift){
    for(const dx of [-.24,.24])for(const dz of [-.24,.24])
      assert.equal(gardenPlayLift(x+dx,z+dz),lift);
    for(const [u,v,w,d] of solids)
      assert.ok(Math.abs(u-x)>w/2+.24||Math.abs(v-z)>d/2+.24);
  }
  check(adult.x,adult.z,adult.lift);
  for(let t=0;t<2*child.half/child.speed;t+=.015){
    const p=positionOnPath(child,t,{});
    for(const d of [-child.dodge,0,child.dodge]){
      const x=p.x+d*Math.cos(p.h),z=p.z-d*Math.sin(p.h);
      check(x,z,child.lift);
      assert.ok(Math.hypot(adult.x-x,adult.z-z)>.8);
    }
  }
});
