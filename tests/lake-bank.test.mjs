import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {lakePromenade} from '../lake-view.js';
import {sailMasts} from '../lake-lighting.js';
import {farBank} from '../lake-bank.js';

W.setData(data);
W.prepRoads();
const [h,shore]=data.water.find(w=>w[3]==='祈福湖');
const level=h/100,lake=W.pts(shore);
function site(){
  const batches={},cylinders=[],boxes=[],entries=[];
  return {batches,cylinders,boxes,entries,mats:{},items:[],ground:W.ground,
    buf:m=>batches[m]??=new W.Buf(),cyl:(...a)=>cylinders.push(a),
    box:(...a)=>boxes.push(a),solid:(...a)=>entries.push(a),
    V:(...p)=>new T.Vector3(...p),beam(){}};
}

test('unequal sail peaks join on one seam above the sheltered part of the platform',()=>{
  const s=site();
  lakePromenade(s,level);
  const cloth=s.batches.lakeCloth;
  const [[x,z,H],[,Z,h]]=sailMasts;
  assert.ok(H>h+.9);
  const deck=s.boxes.find(([,u,y])=>u===384&&Math.abs(y-level-.62)<.01);
  const [,cx,y,cz,w,d,l]=deck;
  for(const [u,v,rise] of sailMasts){
    const mast=s.cylinders.find(([m,X,Y,Z])=>m==='white'&&X===u&&Z===v);
    assert.ok(mast[2]<=y+d&&Math.abs(mast[2]+mast[5]-level-rise)<.001);
    assert.ok(s.entries.some(([X,Z])=>X===u&&Z===v));
  }
  const seam=new Map();
  for(let i=0;i<cloth.nv;i++){
    const [X,Y,Z0]=cloth.P.subarray(3*i,3*i+3);
    assert.ok(Y>level+3.73&&Y<level+H);
    assert.ok(Math.abs(X-cx)<w/2&&Math.abs(Z0-cz)<l/2);
    if(cloth.N[i*4+1]>0&&Math.abs(Z0-(z+Z)/2)<.0001){
      const key=X.toFixed(3);
      if(!seam.has(key))seam.set(key,[]);
      seam.get(key).push(Y);
    }
  }
  assert.ok(seam.size>9);
  for(const heights of seam.values()){
    assert.ok(heights.length>=2);
    assert.ok(Math.max(...heights)-Math.min(...heights)<.001);
  }
  assert.ok(Math.max(...seam.get(x.toFixed(3)))<level+h-1);
});

test('the overhanging willow and two rows of low crowns leave the landing and decks clear',()=>{
  const s=site();
  farBank(s,level);
  const {lakeWillow:g}=s.batches;
  assert.ok(g.nv>0&&g.nv<4000);
  assert.ok(g.I.slice(0,g.ni).every(i=>i<g.nv));
  let overWater=0;
  for(let i=0;i<g.nv;i++){
    const [x,y,z]=g.P.subarray(3*i,3*i+3);
    assert.ok(y>level&&y<level+8);
    if(W.inside(lake,x,z)&&y<level+2)overWater++;
  }
  assert.ok(overWater>50);
  assert.ok(s.items.length<200);
  for(const {x,z,stretch,azimuth} of s.items){
    assert.ok(!W.inside(lake,x,z)&&W.roadGap(x,z)>1);
    assert.ok(Math.hypot(x-562,z-795)>6.42);
    assert.ok(Math.abs(x-384)>7.65||Math.abs(z-806.175)>7.475);
    assert.ok(stretch>.35&&Number.isFinite(azimuth));
  }
});
