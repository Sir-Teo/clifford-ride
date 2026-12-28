import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {seg} from '../navigation.js';
import {compactSixteen} from '../cuiyi-sixteen.js';
import {cuiyiIndex} from '../cuiyi-site.js';
import {sixteenFront,sixteenCap} from '../cuiyi-sixteen-west.js';
import {qingluPlan,qingluTrim} from '../qinglu-elevation.js';
import {qingluDoors} from '../qinglu-doors.js';

W.setData(data);
W.prepRoads();
const polygons=[data.estate[0],data.zones[34][3]].map(W.pts);
const inside=(x,z)=>polygons.every(p=>W.inside(p,x,z));
const dist=(x,z,p)=>Math.min(...p.map((a,i)=>seg(x,z,a,p[(i+1)%p.length])[0]));
const plans=W.walkupLayout().plans,pairs=cuiyiIndex(W.D.buildings,W.roads);
const sites=[[46,895],[47,896],[48,892],[49,872],[53,889],[54,890],[55,870],[871,874]];
const full=i=>plans.get(W.D.buildings[i]);
function model(){
  const mesh={},boxes=[];
  return {...W,boxes,mesh,mats:{},walls:[],tops:[],night:[],fits:[],solid(){},sign(){},
    box:(...a)=>boxes.push(a),cyl(){},buf:m=>mesh[m]??=new W.Buf()};
}
const compact=model();
compactSixteen(compact,roofs);
const matches=({p,cuiyi,walkup})=>sixteenFront(p,cuiyi,walkup);

test('Only the eight stepped or broad frontages on Sixteenth match across the two profiles',()=>{
  for(const rows of [Array.from(plans.values()),compact.tops]){
    const selected=rows.map(matches).filter(Boolean);
    assert.deepEqual(selected.map(s=>s.owner).sort((a,b)=>a-b),sites.map(q=>q[0]));
    assert.equal(selected.filter(s=>s.wide).length,5);
  }
  for(const [i,j] of sites){
    const {p,cuiyi,walkup:e}=full(i);
    assert.deepEqual(pairs.get(W.D.buildings[i]).members,[i,j]);
    for(const [x,z] of p){
      assert.ok(inside(x,z)&&dist(x,z,polygons[0])>357&&dist(x,z,polygons[1])>3.6);
    }
    assert.equal(sixteenFront(p,{...cuiyi,roadIndex:599},e),undefined);
    for(const k of [e.edge,(e.edge+1)%p.length])
      assert.equal(sixteenFront(p.with(k,[p[k][0]+.1,p[k][1]]),cuiyi,e),undefined);
    assert.equal(sixteenFront(p,cuiyi,{...e,bay:e.bay+1}),undefined);
    assert.equal(qingluPlan(p,{cuiyi}).some(w=>w.riseFront||w.courtWing!==undefined),false);
  }
});

for(const [bi,other] of sites)test('Openings, canopy and clothesline at '+bi+' + '+other,()=>{
  const t=compact.tops.find(q=>q.bi===bi),{p,lo,top,walkup:e}=t;
  assert.deepEqual(t.walkup.hits,[]);
  assert.deepEqual(p,full(bi).p);
  const w=qingluPlan(p,t),s=model(),wide=matches(t).wide;
  assert.deepEqual(w,qingluPlan(p,full(bi)));
  assert.deepEqual(w.filter(q=>q.riseFront).map(q=>q.edge),[e.edge]);
  assert.equal(w[e.edge].cells.filter(c=>c==='balcony').length,2);
  const wings=w.filter(q=>q.courtWing!==undefined);
  assert.deepEqual(wings.map(q=>q.courtWing).sort(),wide?[0]:[-1,1]);
  for(const q of w.filter(q=>q.courtWing!==undefined||q.riseFront)){
    const j=q.edge;
    qingluTrim(q,{a:p[j],b:p[(j+1)%20],hi:lo,top:top-1,par:1,bi,fits:s.fits,rng:W.rng,
      trim:[1,1,1],tint:[1,1,1],Q:s.buf('plain'),buf:s.buf});
  }
  const expected=wide?20:10;
  const glass=s.mesh.dquPane;
  assert.equal(glass.nv,4*expected);
  const keys=new Set();
  for(let j=0;j<glass.nv;j+=4){
    const [x,y,z]=glass.P.subarray(3*j,3*j+3);
    keys.add(glass.C[4*j+3]);
    assert.ok(Math.abs((x-e.x)*e.dx+(z-e.z)*e.dz)>5.1);
    assert.ok(y>=lo&&y<top-1);
  }
  assert.equal(keys.size,expected);
  assert.equal(s.fits.length,bi===46?9:bi===53?8:wide?10:bi===49?1:0);
  for(const a of s.fits){
    assert.equal(a[0],3);
    assert.ok(compact.fits.some(b=>a.join()===b.join()));
  }
  const door=model();
  qingluDoors([t],door);
  const metal=s.mesh.metal;
  if(bi===55){
    let rods=0;
    for(let i=0;i<metal.nv;i+=4){
      const height=metal.P[i*3+7]-metal.P[i*3+1];
      if(Math.abs(height-2.848)<.001)rods++;
    }
    assert.equal(rods,2*5*8);
  }
  if(bi===55||bi===49)assert.ok(s.mesh.cloth.nv>=36);
  let triangles=0;
  for(const {P,nv,ni} of [...Object.values(s.mesh),...Object.values(door.mesh)]){
    triangles+=ni/3;
    for(let j=0;j<nv;j++){
      const [x,y,z]=P.subarray(j*3,j*3+3);
      assert.ok(Number.isFinite(y)&&inside(x,z));
    }
  }
  assert.ok(triangles<5000);
});

test('The tiled hoods span the stairs above the rider. The clear terrace at 25 stops short of the tree and the wall posts',()=>{
  for(const [bi] of sites){
    const {walkup:e}=full(bi),{x,y,z,dx,dz,nx,nz}=e;
    const m=model(),pt=(u,h,d)=>[x+u*dx+nx*d,y+h,z+u*dz+nz*d];
    sixteenCap({...m,x,z,pt,block(){},n:[nx,0,nz],dx,dz});
    const Q=m.mesh.plain;
    assert.equal(Q.nv,4*(4*10+8+12*5+10));
    assert.equal(m.mesh.tile.nv,12*4);
    for(let j=0;j<Q.nv;j++){
      const [a,b,c]=Q.P.subarray(3*j,3*j+3);
      assert.ok(b-y>2.91&&b-y<4.12&&inside(a,c)&&W.roadGap(a,c)>.5);
    }
  }
  const roof=compact.mesh.sixteenSheet;
  assert.equal(roof.nv,20);
  for(let j=0;j<roof.nv;j++){
    const [x,y,z]=roof.P.subarray(j*3,j*3+3);
    assert.ok(inside(x,z)&&W.roadGap(x,z)>1.5);
    assert.ok(x> -95.5&&x< -91.2&&z< -502.31);
    assert.ok(y>W.ground(x,z)+2.2);
    assert.ok(Math.hypot(x+94.2,z+501.7)>.65);
  }
});
