import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {seg} from '../navigation.js';
import {cuiyiIndex} from '../cuiyi-site.js';
import {compactSeventeen,atSeventeenDoor} from '../cuiyi-seventeen.js';
import {seventeenFront,seventeenWing,seventeenRail} from '../cuiyi-seventeen-front.js';
import {porches17} from '../cuiyi-seventeen-east.js';
import {cuiyiRoofPlan} from '../cuiyi-roofs.js';
import {qingluPlan,qingluTrim} from '../qinglu-elevation.js';
import {qingluDoors} from '../qinglu-doors.js';

W.setData(data);
W.prepRoads();
const polygons=[data.estate[0],data.zones[34][3]].map(W.pts);
const inside=(x,z)=>polygons.every(p=>W.inside(p,x,z));
const dist=(x,z,p)=>Math.min(...p.map((a,i)=>seg(x,z,a,p[(i+1)%p.length])[0]));
const {plans,blocked}=W.walkupLayout(),pairs=cuiyiIndex(W.D.buildings,W.roads);
const sites=[[898,899],[905,907],[902,906],[901,909],[903,904],[900,908]];
const full=i=>plans.get(W.D.buildings[i]);
function model(){
  const mesh={},boxes=[];
  return {...W,mesh,boxes,mats:{},walls:[],tops:[],night:[],fits:[],solid(){},
    box:(...a)=>boxes.push(a),cyl:(...a)=>boxes.push(a),buf:m=>mesh[m]??=new W.Buf()};
}
const compact=model();
compactSeventeen(compact,roofs);
const face=t=>seventeenFront(t.p,t.cuiyi,t.walkup);
const compactHome=bi=>compact.tops.find(t=>t.bi===bi);

test('Only the southern six doorways on Seventeenth receive these casements',()=>{
  for(const rows of [Array.from(plans.values()),compact.tops]){
    const selected=rows.map(face).filter(Boolean);
    assert.deepEqual(selected.map(s=>s.owner).sort((a,b)=>a-b),[898,900,901,902,903,905]);
    assert.equal(selected.filter(s=>s.wide).length,3);
  }
  for(const [i,j] of sites){
    const {p,cuiyi,walkup:e}=full(i);
    assert.deepEqual(pairs.get(W.D.buildings[i]).members,[i,j]);
    for(const [x,z] of p)assert.ok(inside(x,z)&&dist(x,z,polygons[0])>332&&dist(x,z,polygons[1])>13.6);
    assert.equal(seventeenFront(p,{...cuiyi,roadIndex:598},e),undefined);
    assert.equal(seventeenFront(p,cuiyi,{...e,nz:1}),undefined);
    assert.equal(seventeenFront(p,cuiyi,{...e,bay:e.bay+1}),undefined);
    for(const d of (p.length===16?[-2,-1,0,1,2,3]:[0,1])){
      const k=(e.edge+d)%p.length;
      assert.equal(seventeenFront(p.with(k,[p[k][0]+.1,p[k][1]]),cuiyi,e),undefined);
    }
  }
});

const floorPattern=new Map([[898,20],[905,6],[902,8],[901,6],[903,15],[900,0]]);
for(const [bi,other] of sites)test('Door, glazing and relief on the south side at '+bi+' + '+other,()=>{
  const t=compactHome(bi),{p,lo,top,walkup:e}=t;
  assert.deepEqual(e.hits,full(bi).walkup.hits);
  for(const [X,Z,k] of W.D.items){
    if(k>=3)continue;
    const x=X/10,z=Z/10;
    if(Math.abs(x-e.x)>.94||z<e.z-e.depth||z>e.z)continue;
    assert.ok(blocked({x,z,k})&&atSeventeenDoor({x,z,k}),[bi,x,z,k].join());
  }
  assert.deepEqual(p,full(bi).p);
  const w=qingluPlan(p,t),s=model(),f=face(t);
  assert.deepEqual(w,qingluPlan(p,full(bi)));
  assert.deepEqual(w.filter(q=>q.riseFront).map(q=>q.edge),[e.edge]);
  assert.equal(w[e.edge].cells.filter(c=>c==='balcony').length,2);
  const roof=cuiyiRoofPlan(bi,p,t.cuiyi);
  assert.equal(roof.crown,f.wide?undefined:'pair');
  assert.equal(w[e.edge].crown,roof.crown);
  assert.equal(w.filter(q=>q.wing).length,f.wide?0:2);
  for(const q of w.filter(q=>q.wing||q.riseFront)){
    const j=q.edge;
    assert.equal(q.wing,seventeenWing(f,j));
    qingluTrim(q,{a:p[j],b:p[(j+1)%p.length],hi:lo,top:top-1,par:1,bi,fits:s.fits,rng:W.rng,
      trim:[1,1,1],tint:[1,1,1],Q:s.buf('plain'),buf:s.buf});
  }
  const expected=f.wide?20:30;
  const glass=s.mesh.dquPane;
  assert.equal(glass.nv,4*expected);
  const keys=new Set();
  for(let j=0;j<glass.nv;j+=4){
    const [x,y,z]=glass.P.subarray(3*j,3*j+3);
    keys.add(glass.C[4*j+3]);
    assert.ok(Math.abs(x-e.x)>5.1&&y>=lo&&y<top-1&&inside(x,z));
  }
  assert.equal(keys.size,expected);
  for(const a of s.fits){
    assert.equal(a[0],3);
    assert.ok(compact.fits.some(b=>a.join()===b.join()));
  }
  // Only the original folded towels appear on the west balcony of 905.
  if(bi===905)assert.equal(s.mesh.white.nv,3*6*8);
  assert.equal((s.mesh.cloth?.nv??0)/4,floorPattern.get(bi));
  const door=model();
  qingluDoors([t],door);
  assert.equal(door.mesh.tile.nv,12*4);
  let triangles=0;
  for(const {P,nv,ni} of [...Object.values(s.mesh),...Object.values(door.mesh)]){
    triangles+=ni/3;
    for(let j=0;j<nv;j++){
      const [x,y,z]=P.subarray(j*3,j*3+3);
      assert.ok(Number.isFinite(y)&&inside(x,z));
      if(bi===898&&z< -549.7)assert.ok(Math.hypot(x+64.272,z+550.196)>.49);
    }
  }
  assert.ok(triangles<6000,String(triangles));
});

test('The paired fence details stay inside the garden, behind the piers and away from all three paths',()=>{
  const a=model(),b=model();
  a.tops=sites.map(([i])=>full(i));
  b.tops=compact.tops;
  porches17(a);
  porches17(b);
  assert.deepEqual(a.walls.sort(),b.walls.sort());
  assert.equal(a.mesh.metal.nv,b.mesh.metal.nv);
  const pots=a.boxes.filter(([m,x,,z])=>m==='plain'&&x>9&&x<12&&z< -551&&z> -551.31);
  assert.equal(pots.length,6);
  for(const [,x,y,z] of pots)assert.ok(inside(x,z)&&y>W.ground(x,z)-.05&&W.roadGap(x,z)>1);
  const {P,nv}=a.mesh.metal;
  for(let j=0;j<nv;j++){
    const [x,y,z]=P.subarray(j*3,j*3+3);
    assert.ok(Number.isFinite(y)&&inside(x,z));
    assert.ok(Math.min(...[14,46.05,78.5].map(X=>Math.abs(x-X)))>1.52);
    assert.ok(z>=(x>63?-551.051:-551.491)&&z< -550.83);
  }
  for(const w of ['sw901','se903','sw900']){
    const m=model();
    seventeenRail(m,w,10,12,-551.49);
    const q=m.mesh.metal;
    for(let j=0;j<q.nv;j++){
      const z=q.P[3*j+2];
      assert.ok(z> -551.49&&z< -550.83);
    }
  }
});
