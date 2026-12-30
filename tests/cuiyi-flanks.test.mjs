import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {cuiyiIndex} from '../cuiyi-site.js';
import {twelfthPatio} from '../cuiyi-patio.js';
import {sixteenLaundry} from '../cuiyi-laundry.js';
import {compactCuiyiEast,cuiyiEast} from '../cuiyi-east.js';
import {compactSixteen,cuiyiSixteen,sixteenAxis,sixteenEdge} from '../cuiyi-sixteen.js';
import {compactSeventeen} from '../cuiyi-seventeen.js';
import {compactNine} from '../luyi-nine.js';
import {compactFifteen} from '../cuiyi-fifteen.js';
import {compactCuiyiSouth,cuiyiSouth} from '../cuiyi-south.js';
import {cuiyiWalk,cuiyiWalkLift} from '../cuiyi-walk.js';
import {qingluPlan,qingluTrim} from '../qinglu-elevation.js';
import {serviceCourt} from '../cuiyi-flanks.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),pairs=cuiyiIndex(data.buildings,W.roads);
const owners=[43,50,56,63,70,77,84,847,853,900];

function site(){
  const mesh={},solids=[];
  return {...W,mesh,solids,buf:m=>mesh[m]??=new W.Buf(),tops:[],walls:[],night:[],fits:[],mats:{},
    box(){},cyl(){},sign(){},solid:(...q)=>solids.push(q)};
}
const compact=site();
compactCuiyiEast(compact,roofs);
compactSixteen(compact,roofs);
compactSeventeen(compact,roofs);
compactFifteen(compact,roofs);
compactCuiyiSouth(compact,roofs);
compactNine(compact,roofs);

test('only the surveyed east recesses on 绿怡东路 receive five bespoke edges',()=>{
  const found=[...new Set(pairs.values())].filter(t=>serviceCourt(t.p)!==undefined);
  assert.deepEqual(found.map(t=>t.members[0]).sort((a,b)=>a-b),owners);
  for(const {p,site,members} of found){
    const i=serviceCourt(p),alternate=p.with(i+2,[p[i+2][0]+.1,p[i+2][1]]);
    assert.equal(serviceCourt(alternate),undefined);
    assert.ok(qingluPlan(p,{}).every(w=>w.flank===undefined));
    assert.ok(qingluPlan(alternate,{cuiyi:site}).every(w=>w.flank===undefined));
    for(const [x,z] of p){
      assert.ok(W.inside(estate,x,z));
      const clearance={43:397,50:426,853:458,900:368}[members[0]]??487;
      assert.ok(estate.every((a,j)=>seg(x,z,a,estate[(j+1)%estate.length])[0]>clearance));
    }
  }
});

for(const bi of owners)test('full and compact stacks align with shelves and recess on pair '+bi,()=>{
  const pair=pairs.get(data.buildings[bi]),s=site(),p=pair.p;
  const {lo,top,p:compactP,walkup}=compact.tops.find(t=>t.bi===bi);
  assert.deepEqual(compactP,p);
  const walls=qingluPlan(p,{cuiyi:pair.site,walkup}),i=serviceCourt(p);
  assert.deepEqual(walls.filter(w=>w.flank!==undefined).map(w=>w.flank),[0,1,2,3,4]);
  for(let j=i;j<i+5;j++){
    assert.ok(walls[j].cells.every(c=>c==='solid'));
    qingluTrim(walls[j],{a:p[j],b:p[j+1],hi:lo,top:top-1,par:1,bi,fits:s.fits,
      trim:[1,1,1],tint:[1,1,1],Q:s.buf('plain'),buf:s.buf});
  }
  const [x,z]=p[i],back=p[i+2][0];
  assert.deepEqual(s.fits,compact.fits.filter(([,X,,Z])=>X>back&&X<x+.58&&Z<z&&Z>p[i+5][1]));
  const ac=s.fits.filter(([k])=>k===3),bars=s.fits.filter(([k])=>k===1);
  assert.equal(ac.length,bi===43?8:[63,77,853,900].includes(bi)?10:9);
  assert.equal(bars.length,10);
  assert.ok(bars.every(([,X,,Z])=>X===back+.01&&Z<p[i+1][1]&&Z>p[i+3][1]));
  const Q=s.mesh.plain;
  for(const [,X,Y,Z] of ac){
    assert.equal(X,x+.01);
    // The existing fitting's feet lie 35 cm below its origin.
    let support=false;
    for(let k=0;k<Q.nv;k++){
      const [u,h,v]=Q.P.subarray(3*k,3*k+3);
      if(u>x+.48&&Math.abs(v-Z)<.56&&Math.abs(h-Y+.35)<.001)support=true;
    }
    assert.ok(support);
  }
  if(bi===50){
    const north=ac.filter(([,,,Z])=>Z< -483.3);
    assert.equal(north.length,4);
    assert.ok(Math.abs(north[0][2]-lo-4.4308)<.001);
  }
  if(bi===900){
    const north=ac.filter(([,,,Z])=>Z< -543.2).sort((a,b)=>a[2]-b[2]);
    assert.equal(north.length,5);
    assert.ok(Math.abs(north[1][2]-north[0][2]-.771)<.001);
    assert.ok(north[2][2]-north[1][2]>5);
  }
  if(bi===43){
    const south=ac.filter(([,,,Z])=>Z> -508.8);
    assert.equal(south.length,4);
    assert.ok(south[2][2]-south[1][2]>6);
  }
  if(bi===853)for(const [Z,h] of [[-452.19,5.6346],[-443.61,8.7346]])
    assert.ok(ac.some(([,,Y,v])=>Math.abs(v-Z)<.001&&Math.abs(Y-lo-h)<.001));
  if(bi===56)assert.ok(ac.some(([,X,Y,Z])=>Y-lo>5.62&&Y-lo<5.64&&Z> -384.4));
  for(const q of [Q,s.mesh.metal])for(let j=0;j<q.nv;j++){
    const [u,h,v]=q.P.subarray(3*j,3*j+3);
    assert.ok(W.inside(estate,u,v)&&u<x+.56&&h>lo-.001&&h<top);
    assert.ok(v<z+.001&&v>p[i+5][1]-.001);
  }
});

test('low planting opens the service view and the hydrant clears both riding lines',()=>{
  assert.ok(data.items.some(([x,z,k])=>x===922&&z===-4186&&k===0));
  assert.equal(W.D.items.filter(([x,z,k,s])=>x===862&&z===-4052&&k===0&&s===47).length,1);
  // Worst radius of the full/compact crowns including the distant cards.
  const tree=[86.2,-405.2],radius=8.63*.47;
  for(const i of [56,847]){
    const p=pairs.get(data.buildings[i]).p;
    assert.ok(p.every((a,j)=>seg(...tree,a,p[(j+1)%p.length])[0]>radius+1.26));
  }
  const path=W.roads[577].p;
  assert.ok(path.slice(1).every((a,i)=>seg(...tree,a,path[i])[0]>1.75));
  assert.ok(!W.D.items.some(([x,z,k])=>x===922&&z===-4186&&k===0));
  for(const compact of [true,false]){
    const s=site();
    cuiyiWalk(s,compact);
    assert.deepEqual(s.solids.filter(([x,z])=>x===92.06&&z===-384.99),[[92.06,-384.99,.29,.24]]);
    assert.ok(W.roadGap(92.06,-384.99)>2);
  }
});

test('paired ends of 578 leave the covers in the northern grass bed clear',()=>{
  const tree=[90.1,-344.1],radius=8.63*.44;
  assert.ok(data.items.some(([x,z,k])=>x===919&&z===-3418&&k===0));
  assert.equal(W.D.items.filter(([x,z,k,s])=>x===901&&z===-3441&&k===0&&s===44).length,1);
  for(const i of [63,70]){
    const p=pairs.get(data.buildings[i]).p;
    assert.ok(p.every((a,j)=>seg(...tree,a,p[(j+1)%p.length])[0]>radius+1.26));
    for(const [x,z] of p)
      assert.ok(estate.every((a,j)=>seg(x,z,a,estate[(j+1)%estate.length])[0]>547));
  }
  for(const [x,z,k] of W.D.items)if(k===0)for(const [u,v] of [[91.89,-343.06],[89.8,-341.62],[86.68,-342.42]])
    assert.ok(Math.hypot(u-x/10,v-z/10)>1.15);
});

for(const reduced of [true,false])test('covered scooter, outboard wheels and rounded planting clear the garden walk in '+(reduced?'compact':'full'),()=>{
  const s=site(),[bike]=cuiyiWalk(s,reduced);
  const {x,z}=bike,screen=s.mesh.scooterScreen;
  assert.equal(bike.s,-Math.PI/2);
  assert.ok(s.solids.some(([a,b,w,d])=>x===a&&z===b&&w>=1.728&&d>=.8));
  assert.ok(s.mats.scooterScreen.transparent&&!s.mats.scooterScreen.depthWrite);
  assert.equal(screen.nv,20);
  for(let j=0;j<screen.nv;j++){
    const [X,Y,Z]=screen.P.subarray(3*j,3*j+3);
    assert.ok(Math.abs(X-x)<=.865&&Math.abs(Z-z)<=.4&&Y>W.ground(X,Z)+1);
  }
  for(const side of [-1,1]){
    const u=x+.56,v=z+side*.283;
    assert.equal(cuiyiWalkLift(u,v),0);
    const y=W.ground(u,v)+W.roadY(W.roads[580].c);
    let bottom=Infinity;
    for(let j=0;j<s.mesh.white.nv;j++){
      const [X,Y,Z]=s.mesh.white.P.subarray(3*j,3*j+3);
      if(Math.abs(X-u)<.21&&Math.abs(Z-v)<.05)bottom=Math.min(Y,bottom);
    }
    assert.ok(Math.abs(bottom-y)<.007);
  }
  const path=W.roads[578].p,hedge=s.mesh.hedge;
  const ends=new Set();
  for(let j=0;j<hedge.nv;j++){
    const [u,y,v]=hedge.P.subarray(3*j,3*j+3);
    assert.ok(W.inside(estate,u,v)&&y<W.ground(u,v)+1.03);
    if(u>92&&u<93&&v>=-549&&v< -503){
      const wing=[-503.68,-513.04,-533.76,-543.41].find(z=>v>=z-5.01&&v<=z+.01);
      assert.ok(wing&&W.roadGap(u,v)>2,[u,v].join());
      ends.add(wing);
    }
    if(v>=-365&&v<=-317){
      assert.ok(u<93.28);
      assert.ok(path.slice(1).every((a,i)=>seg(u,v,a,path[i])[0]>1.3));
    }
  }
  assert.equal(ends.size,4);
});

test('Twelfth corner returns to the existing pier exactly once per renderer',()=>{
  const full=site();
  full.tops=compact.tops.map(({cuiyi,p,lo,walkup})=>({cuiyi,p,lo,walkup}));
  for(const s of [compact,full]){
    const patio=()=>s.solids.filter(([x,z])=>x===88.315&&z===-303.635);
    assert.equal(patio().length,s===compact?1:0);
    cuiyiSouth(s,s===compact);
    const [[x,z,w,d]]=patio();
    assert.equal(patio().length,1);
    assert.ok(Math.abs(x+w/2-91.19)<1e-6&&Math.abs(z-d/2+305.07)<1e-6);
    assert.equal(z+d/2,-302.2);
    // Bicycle at the same screen. Its handlebar projects behind the post.
    assert.ok(s.solids.some(([X,Z,W,D])=>X===88.62&&Z+D/2<z-d/2-.14&&W===1.75));
  }
});

test('patio meshes attach to the surveyed entrance and clear the street',()=>{
  const s=site(),t=compact.tops.find(t=>t.bi===77),pos=[];
  s.box=(...a)=>pos.push(a);
  twelfthPatio({...s,tops:[{...t,p:t.p.with(5,[91.6,-302.2])}]});
  assert.equal(pos.length,0);
  twelfthPatio({...s,tops:[t]});
  assert.equal(pos.filter(([m,,,z,w])=>m==='metal'&&z===-305.07&&w===.046).length,3);
  for(const [m,x,y,z,w,h,d] of pos){
    assert.ok(Number.isFinite(y)&&y+h<t.lo+3);
    for(const u of [x-w/2,x+w/2])for(const v of [z-d/2,z+d/2])
      assert.ok(W.inside(estate,u,v)&&W.roadGap(u,v)>1.1);
  }
  for(const q of Object.values(s.mesh))for(let j=0;j<q.nv;j++){
    const [x,y,z]=q.P.subarray(3*j,3*j+3);
    assert.ok(y>W.ground(x,z)&&y<t.lo+3&&W.roadGap(x,z)>1.1);
  }
});

test('the lamp stands between the side path, approach sign and street hedge',()=>{
  const s=site(),path=W.roads[579].p;
  cuiyiWalk(s,true);
  const x=89.52,z=-284.1;
  assert.ok(s.solids.some(([a,b,w,d])=>a===x&&b===z&&w===.161));
  assert.ok(path.slice(1).every((a,i)=>seg(x,z,a,path[i])[0]>2.5));
  assert.ok(x-88.26>1.12/2+.56&&Math.hypot(x-89.15,z+282.94)>1.1);
  for(const i of [77,84]){
    const p=pairs.get(data.buildings[i]).p;
    for(const [x,z] of p)
      assert.ok(estate.every((a,j)=>seg(x,z,a,estate[(j+1)%estate.length])[0]>591));
  }
});

test('the two round pipes reach the sloping ground and clear the garden entrance',()=>{
  const s=site(),cyl=[];
  cuiyiEast({...s,tops:compact.tops,cyl:(...p)=>cyl.push(p)},true);
  const pipes=cyl.filter(q=>q[4]===.063);
  assert.equal(pipes.length,4);
  for(const [,x,y,z] of pipes.filter(q=>q[5]===15.5)){
    assert.ok(pipes.some(([,a,b,c,,h])=>a===x&&c===z&&Math.abs(b+h-y)<.001&&b<W.ground(x,z)));
    assert.ok(W.roadGap(x,z)>2);
  }
});

test('the laundry terrace replaces one screen only, away from the public stair',()=>{
  const full=site();
  full.tops=compact.tops.map(({cuiyi,p,lo,walkup})=>({cuiyi,p,lo,walkup}));
  for(const s of [compact,full]){
    const steps=()=>s.solids.filter(([x,z])=>x===89.075&&z===-491.133);
    assert.equal(steps().length,s===compact?1:0);
    cuiyiSixteen(s,s===compact);
    assert.equal(steps().length,1);
    const lines=s.walls.filter(([x,z])=>x>78&&z===-491.06);
    assert.deepEqual(lines,[[79.79,-491.06,88.54,-491.06],[89.61,-491.06,91.29,-491.06],[91.29,-491.06,91.29,-488.8]]);
    const [[x,z,w]]=steps();
    assert.ok(Math.abs(x-w/2-lines[0][2])<.001&&Math.abs(x+w/2-lines[1][0])<.001);
    assert.ok(W.roadGap(x,z)>1.3);
  }
});

test('Sixteenth’s shade follows the jog in the wall with a clear sight line to the washing machine',()=>{
  const s=site(),boxes=[],lo=compact.tops.find(t=>t.bi===50).lo;
  s.box=(...a)=>boxes.push(a);
  sixteenLaundry(s,lo,79.79,91.29,-491.06);
  const panels=boxes.filter(([m,,,,,h])=>m==='metal'&&h===.051);
  assert.equal(panels.length,2);
  for(const [,x,y,z,w,,d] of panels){
    assert.ok(Math.abs(z+d/2-(x<84.4?-490.2:-488.8))<.001);
    assert.ok(y>lo+2.5&&y<lo+2.75);
  }
  const washer=boxes.find(([,x,,,w])=>x===89.1&&w===.633);
  assert.ok(washer&&washer[2]===lo-.08&&washer[3]-washer[6]/2> -491);
  const check=(x,z)=>{
    assert.ok(W.inside(estate,x,z)&&W.roadGap(x,z)>.58,[x,z].join());
    if(x<87)assert.ok(z>sixteenAxis(x)+sixteenEdge(x),[x,z].join());
    assert.ok(x-78.25>1.3);
  };
  for(const [,x,y,z,w,h,d] of boxes){
    assert.ok(h>0&&y+h<lo+3);
    for(const a of [x-w/2,x+w/2])for(const b of [z-d/2,z+d/2])check(a,b);
    if(z<washer[3]&&y<lo+.6&&y+h>lo+.25)
      assert.ok(x+w/2<88.85||x-w/2>89.35);
  }
  assert.ok(s.mesh.cloth.nv>0);
  for(const q of Object.values(s.mesh))for(let i=0;i<3*q.nv;i+=3)
    check(q.P[i],q.P[i+2]);
});
