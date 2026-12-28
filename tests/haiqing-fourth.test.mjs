import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {fourth,fourthEnd,fourthRear} from '../haiqing-fourth.js';
import {waveFront} from '../haiqing-wave-front.js';
import {entryLevels,gardenEntryLift} from '../haiqing-south-entry.js';
import {haiqingGardens} from '../haiqing-gardens.js';
import {fitHaiqing,haiqingBlocked} from '../haiqing-site.js';
import {hupanEnv} from '../hupan-kit.js';
import {segmentDistance} from '../navigation.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const {D,ground}=W,sites=D.haiqing.sites,s=fitHaiqing(sites[41],ground);
const estate=W.pts(data.estate[0]),zone=W.pts(data.zones[3][3]);
const cells={},walls=[],fits=[],boxes=[];
const local=hupanEnv({...W,walls,fits,buf:m=>cells[m]??=new W.Buf(),box:(...p)=>boxes.push(p)},s);
const nearest=(x,z)=>Math.min(...walls.map(p=>segmentDistance(x,z,p.slice(0,2),p.slice(2))));
const check=(x,z)=>{
  assert.ok(x>-782&&x< -754&&z>239&&z<271,[x,z].join());
  assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z)&&W.roadGap(x,z)>2);
};
fourthEnd(local,s);
fourthRear(local,s);
waveFront(local,s);

test('the three exposed elevations only match section 41 on the private walk',()=>{
  assert.deepEqual(sites.filter(fourth).map(s=>s.index),[41]);
  assert.equal(D.zones[3][0],'海晴居');
  for(const changed of [{lane:{i:468,c:7}},{dir:1},{width:17.6},{z:s.z+2}]){
    assert.ok(!fourth({...s,...changed}));
    waveFront({},{...s,...changed});
  }
  for(const p of s.p)check(...p);
  for(const {P,nv} of Object.values(cells)){
    assert.ok(P.subarray(0,nv*3).every(Number.isFinite));
    for(let i=0;i<nv;i++)check(P[3*i],P[3*i+2]);
  }
  for(const [,x,,z,w,h,d,,yaw] of boxes){
    assert.ok(w>0&&h>0&&d>0);
    for(const i of [-.5,.5])for(const j of [-.5,.5])
      check(x+i*w*Math.cos(yaw)+j*d*Math.sin(yaw),z+j*d*Math.cos(yaw)-i*w*Math.sin(yaw));
  }
  assert.equal(cells.walkupIron.nv,(2*3+10*5)*4);
  assert.equal(walls.length,3+2*3);
});

test('the blank end faces the road with the stacked units turned towards 468',()=>{
  const placed=[],shelves=[],windows=[];
  fourthEnd({...local,point:(...p)=>p,fits:placed,windowBay:(...args)=>windows.push(args),
    block:(...p)=>{if(p[4]===.084)shelves.push(p)},quad(){},buf:()=>new W.Buf()},s);
  assert.equal(windows.length,6*6);
  assert.equal(placed.length,24);
  assert.equal(placed.filter(([,x,,z])=>z>8.05).length,8);
  for(const [,x,y,z] of placed){
    assert.ok(x<11||z<4.97);
    assert.ok(y+.2975<17.63);
    const dx=z>8.05?0:.199,dz=z>8.05?.199:0;
    assert.ok(shelves.some(([u,h,v])=>Math.hypot(u-x-dx,v-z-dz,h+.434-y)<.0001));
  }
  assert.equal(fits.length,placed.length);
});

test('the split stair reaches the path and the screen clears hedges, stalls and neighbouring garden walk',()=>{
  const {door,flights,stops}=entryLevels(s,ground);
  assert.deepEqual(flights.filter(f=>f[4]).map(f=>f[4]),[5,5]);
  for(const [u,,lip] of stops)for(let j=0;j<=300;j++){
    const v=door+(lip-door)*j/300,[x,,z]=local.point(u,0,v);
    const lift=gardenEntryLift(x,z,sites,ground);
    assert.ok(nearest(x,z)>.365&&lift>.1);
    if(j===0)assert.ok(Math.abs(ground(x,z)+lift-s.base)<1e-6);
    if(j===300)assert.ok(Math.abs(lift-.136)<.001);
  }
  for(const i of [457,467,468]){
    const r=W.roads[i];
    for(let d=0;d<r.len;d+=.18)assert.ok(nearest(...W.at(r,d))>r.w/2+2);
  }
  for(const [X,Z] of D.bays){
    if(X< -7850||X> -7800||Z<2290||Z>2810)continue;
    for(const x of [-2.91,2.91])for(const z of [-1.41,1.41])assert.ok(nearest(X/10+x,Z/10+z)>1);
  }
  function clear({x,z,k,s}){
    if(x> -753||x< -780||z<238||z>273)return;
    assert.ok(nearest(x,z)>(k===2?s*.85+.13:.62),[x,z].join());
  }
  for(const [X,Z,k,S] of D.items){
    const t={x:X/10,z:Z/10,k,s:S/100};
    if(!haiqingBlocked(t))clear(t);
  }
  for(const t of haiqingGardens(sites,W.roads,D.items))clear(t);
});
