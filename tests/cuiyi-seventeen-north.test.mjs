import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {seg} from '../navigation.js';
import {cuiyiIndex} from '../cuiyi-site.js';
import {compactSeventeen} from '../cuiyi-seventeen.js';
import {northFront,northWing} from '../cuiyi-seventeen-north.js';
import {northDoors17,northShells17} from '../cuiyi-seventeen-east.js';
import {northPatios} from '../cuiyi-seventeen-patios.js';
import {qingluPlan,qingluTrim} from '../qinglu-elevation.js';
import {qingluDoors} from '../qinglu-doors.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),district=W.pts(data.zones[34][3]);
const dist=(x,z,p)=>Math.min(...p.map((a,i)=>seg(x,z,a,p[(i+1)%p.length])[0]));
const {plans}=W.walkupLayout(),pairs=cuiyiIndex(W.D.buildings,W.roads);
const sites=[[42,873],[910,911],[41,912],[913,914],[915,916],[40,917]];
const full=i=>plans.get(W.D.buildings[i]);
const face=t=>northFront(t.p,t.cuiyi,t.walkup);
function model(){
  const mesh={},boxes=[];
  return {...W,mesh,boxes,mats:{},walls:[],tops:[],night:[],fits:[],solid(){},
    box:(...a)=>boxes.push(a),cyl:(...a)=>boxes.push(a),buf:m=>mesh[m]??=new W.Buf()};
}
const compact=model(),updated=compactSeventeen(compact,roofs);
const east=northDoors17(model(),roofs);
const compactHome=i=>[...compact.tops,...east].find(t=>t.bi===i);
const check=(x,y,z)=>{
  assert.ok(Number.isFinite(y)&&W.inside(estate,x,z)&&W.inside(district,x,z));
  assert.ok(z> -571.2&&z< -557&&x> -83&&x<92);
};
function inside(s){
  for(const m of Object.values(s.mesh)){
    assert.ok(m.I.subarray(0,m.ni).every(i=>i<m.nv));
    for(let j=0;j<m.nv;j++)check(...m.P.subarray(3*j,3*j+3));
  }
  for(const [,x,y,z] of [...s.boxes,...s.fits])check(x,y,z);
}

test('Six inward entrances fit 599. Each unchanged roof clips exactly two rear vertices of the straight district line',()=>{
  const selected=[...plans.values()].map(face).filter(Boolean);
  assert.deepEqual(selected.map(t=>t.owner).sort((a,b)=>a-b),[40,41,42,910,913,915]);
  for(const [i,j] of sites){
    assert.deepEqual(pairs.get(W.D.buildings[i]).members,[i,j]);
    const {p,cuiyi,walkup:e}=full(i);
    assert.equal(cuiyi.street,'绿怡十七街');
    let clipped=0;
    for(const [x,z] of p){
      assert.ok(W.inside(estate,x,z)&&dist(x,z,estate)>304);
      if(!W.inside(district,x,z)){
        assert.ok(z<=-579.6&&dist(x,z,district)<1.4);
        clipped++;
      }
    }
    assert.equal(clipped,2);
    assert.ok(W.inside(district,e.x,e.z)&&dist(e.x,e.z,district)>13.5);
    assert.equal(northFront(p,{...cuiyi,roadIndex:598},e),undefined);
    assert.equal(northFront(p,cuiyi,{...e,nz:-1}),undefined);
    assert.equal(northFront(p,cuiyi,{...e,bay:e.bay+1}),undefined);
    for(const k of p.length===16?[13,14,15,0,1,2]:[19,0])
      assert.equal(northFront(p.with(k,[p[k][0]+.1,p[k][1]]),cuiyi,e),undefined);
  }
});

test('Three reduced shells replace the five inward edges only. They keep eleven rear and side walls and the whole original deck',()=>{
  assert.equal(updated.size,3);
  const s=model();
  const replacements=northShells17(s,east);
  for(const t of east){
    assert.ok(roofs.includes(t.shell));
    assert.equal(t.shell.north17,undefined);
    const list=updated.get(t.shell);
    assert.deepEqual(list,new Set([0,1,13,14,15]));
    assert.deepEqual(list,replacements.get(t.shell));
    assert.ok(!compact.tops.some(q=>q.p.join()===t.p.join()));
    assert.equal(northShells17(model(),[{...t,bi:42}]).size,0);
    const changed={...t.shell,p:t.p.with(7,[t.p[7][0]+.1,t.p[7][1]])};
    assert.deepEqual(northDoors17(model(),[changed]),[]);
  }
  inside(s);
});

for(const [bi,j] of sites)test('Front glazing, tiled slope and clear access at '+bi+' + '+j,()=>{
  const t=compactHome(bi),s=model(),f=face(t);
  assert.equal(f.owner,bi);
  const {p,lo,top,walkup:e}=t,w=qingluPlan(p,t);
  assert.deepEqual(p,full(bi).p);
  assert.deepEqual(w,qingluPlan(p,full(bi)));
  assert.deepEqual(w.filter(q=>q.riseFront).map(q=>q.edge),[e.edge]);
  assert.equal(w[e.edge].cells.filter(c=>c==='balcony').length,2);
  assert.equal(w[e.edge].fenced,f.project);
  assert.equal(w[e.edge].crown,f.project?'pair':undefined);
  for(const q of w.filter(q=>q.wing||q.riseFront||q.courtWing!==undefined)){
    const k=q.edge;
    assert.equal(q.wing,northWing(f,k));
    qingluTrim(q,{a:p[k],b:p[(k+1)%p.length],hi:lo,top:top-1,par:1,bi,fits:s.fits,rng:W.rng,
      trim:[1,1,1],tint:[1,1,1],Q:s.buf('plain'),buf:s.buf});
  }
  const glass=s.mesh.dquPane,expected=f.project?30:f.wide?20:10;
  assert.equal(glass.nv,expected*4);
  const seeds=new Set();
  for(let k=0;k<glass.nv;k+=4)seeds.add(glass.C[4*k+3]);
  assert.equal(seeds.size,expected);
  assert.ok(s.fits.length>=4);
  for(const a of s.fits)assert.ok(compact.fits.some(b=>a.join()===b.join()));
  const door=model();
  qingluDoors([t],door);
  assert.equal(door.mesh.tile.nv,12*4);
  assert.ok(!door.mesh.qingyiNumber);
  for(let k=0;k<door.mesh.tile.nv;k++)assert.ok(door.mesh.tile.P[3*k+1]>e.y+3.34);
  inside(door);inside(s);
});

test('The gardens keep the lane, tree bases, short passages and all six thresholds clear in both renderers',()=>{
  const a=model(),b=model();
  northPatios(a,sites.map(([i])=>full(i)));
  northPatios(b,sites.map(([i])=>compactHome(i)));
  assert.deepEqual(a.walls,b.walls);
  assert.equal(a.walls.length,30);
  assert.equal(a.mesh.sixteenSheet.nv,4*(8+10));
  assert.ok(a.mats.sixteenSheet.transparent&&!a.mats.sixteenSheet.depthWrite);
  inside(a);inside(b);
  for(const w of a.walls){
    const distance=(x,z)=>seg(x,z,w.slice(0,2),w.slice(2))[0];
    for(const [X,Z,k] of W.D.items)if(k<2&&Z< -5600&&X>=0&&X<960)assert.ok(distance(X/10,Z/10)>.46);
    for(const {walkup:e} of east)
      for(let d=0;d<e.depth+.5;d+=.1)assert.ok(distance(e.x,e.z+d)>1.66);
    for(const x of [28.7,62.1])assert.ok(distance(x,-562.3)>1.59);
    for(let j=0;j<=10;j++){
      const t=j/10;
      assert.ok(W.roadGap(w[0]+t*(w[2]-w[0]),w[1]+t*(w[3]-w[1]))>1.45);
    }
  }
  for(const [,x,y,z] of a.boxes){
    const e=sites.map(([i])=>full(i).walkup).find(e=>Math.abs(x-e.x)<1.472);
    assert.equal(e,undefined);
    assert.ok(W.roadGap(x,z)>1.25);
  }
});
