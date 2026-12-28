import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {roadGap} from '../landmarks.js';
import {diewuSite} from '../diewu-site.js';
import {diewuDoors,planDiewuDoors} from '../diewu-doors.js';

const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
W.setData(data);
W.prepRoads();
const tops=data.buildings.map(b=>{
  const p=W.pts(b[4]),diewu=diewuSite(b);
  if(!diewu)return {p};
  if(p.reduce((sum,[x,z],k)=>{
    const [X,Z]=p[(k+1)%p.length];
    return sum+x*Z-X*z;
  },0)>0)p.reverse();
  let hi=-Infinity;
  for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],n=Math.ceil(Math.hypot(X-x,Z-z)/2);
    for(let j=0;j<n;j++)hi=Math.max(hi,W.ground(x+(X-x)*j/n,z+(Z-z)*j/n));
  }
  return {p,diewu,lo:hi+.25};
});
const blocked=planDiewuDoors(tops,{ground:W.ground,roadGap,items:data.items});
const chosen=tops.filter(t=>t.walkup);

test('all 156 entrance bays are street-facing, outside nearby outlines and clear of kerbs',()=>{
  assert.equal(chosen.length,156);
  const local=tops.filter(t=>t.p.some(([x,z])=>x>=-500&&x<-100&&z>60&&z<890));
  const water=data.water.map(([,ring])=>W.pts(ring));
  const ponds=[[-211.5,-174.5,491.5,517.5],[-325,-318,384,399],[-308,-301,384,399]];
  for(const {p,diewu,walkup:e,lo} of chosen){
    assert.ok(diewu.frontEdges.includes(e.edge));
    const [x,z]=p[e.edge],[X,Z]=p[(e.edge+1)%p.length];
    const L=Math.hypot(X-x,Z-z),n=Math.round(L/3.4);
    assert.equal(e.width,L/n);
    if(L>9)assert.ok(e.bay>0&&e.bay<n-1);
    assert.ok(Math.hypot(x+(X-x)*(e.bay+.5)/n-e.x,z+(Z-z)*(e.bay+.5)/n-e.z)<1e-8);
    assert.ok(e.y<=lo&&e.y>e.grade);
    assert.ok(e.steps>=1&&e.steps<=3&&(e.y-e.grade)/e.steps<=.17);
    const neighbours=local.filter(t=>t.p.some(([x,z])=>Math.abs(x-e.x)<35&&Math.abs(z-e.z)<35));
    const reach=e.inset?1.04:1.29;
    for(const offset of [-reach,0,reach])for(const d of [.05,.8,1.37,e.depth]){
      const a=e.x+offset*e.dx+d*e.nx,b=e.z+offset*e.dz+d*e.nz;
      assert.ok(roadGap(a,b)>.15);
      assert.ok(!neighbours.some(t=>W.inside(t.p,a,b)));
      assert.ok(!water.some(p=>W.inside(p,a,b)));
      assert.ok(!ponds.some(([l,r,n,s])=>a>l&&a<r&&b>n&&b<s));
    }
  }
  const removed=data.items.filter(([X,Z,k])=>blocked({x:X/10,z:Z/10,k}));
  // The unchanged export includes planting in the longer approaches.
  // The runtime overlay moves those instances before door planning.
  assert.deepEqual([0,1,2,3,4].map(k=>removed.filter(q=>q[2]===k).length),[14,2,109,0,9]);
  const current=planDiewuDoors(tops.map(t=>({...t})),{ground:W.ground,roadGap,items:W.D.items});
  const hits=W.D.items.filter(([X,Z,k])=>current({x:X/10,z:Z/10,k}));
  assert.equal(hits.filter(([x,z])=>x>=-4550&&x< -1710&&z>1810&&z<2110).length,0);
});

test('door lights, handsets, treads, tiled canopies and paving share existing materials',()=>{
  const boxes=[],quads=[];
  diewuDoors(tops,{ground:W.ground,box:(...a)=>boxes.push(a),buf:m=>({quad:(...args)=>quads.push([m,...args])})});
  assert.equal(quads.filter(([m])=>m==='tile').length,156);
  assert.equal(quads.filter(([m])=>m==='rail').length,156);
  assert.equal(quads.filter(([m])=>m==='lobbyGlass').length,312);
  for(const [,x,y,z,w,h,d,,angle] of boxes){
    assert.ok([x,y,z,w,h,d,angle].every(Number.isFinite)&&w>0&&h>0&&d>0);
    assert.ok(roadGap(x,z)>.5);
  }
  for(const [m,A,B,C,D,N,uv] of quads){
    assert.ok([A,B,C,D,N,uv].flat(2).every(Number.isFinite));
    const [x,y,z]=B.map((v,i)=>v-A[i]),[a,b,c]=C.map((v,i)=>v-A[i]);
    assert.ok((y*c-z*b)*N[0]+(z*a-x*c)*N[1]+(x*b-y*a)*N[2]>0,m+' winding');
    if(m==='pave')for(const [x,y,z] of [A,B,C,D])assert.ok(Math.abs(y-W.ground(x,z)-.055)<1e-6);
  }
  assert.ok(boxes.length*12+quads.length*2<33000);
});

test('skip an entirely blocked front and avoid the obstructed bay when there is a choice',()=>{
  const t={p:[[0,0],[7,0],[7,-3],[0,-3]],lo:.25,diewu:{frontEdges:[0]}};
  const other={p:[[0,.2],[7,.2],[7,2],[0,2]]};
  const env={ground:()=>0,roadGap:()=>4};
  planDiewuDoors([t,other],env);
  assert.equal(t.walkup,null);
  other.p=[[1,.2],[1.1,.2],[1.1,.3],[1,.3]];
  planDiewuDoors([t,other],env);
  assert.equal(t.walkup.bay,1);
  planDiewuDoors([t],{...env,roadGap:()=>1.35});
  assert.equal(t.walkup,null);
});
