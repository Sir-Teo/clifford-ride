import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {roadIndex,blocksTravelLane} from '../navigation.js';
import {parkingHeights} from '../parking-pose.js';
import {innerStreetGrade} from '../funing-grade.js';
import {innerCars,innerCut,innerFuningPlan,innerLift,innerPoint,innerOffset,innerStation} from '../funing-inner-plan.js';
import {innerFuning} from '../funing-inner.js';
import {zebraCrossings} from '../tactile.js';
import {humpField,wheelResponse,speedHumps} from '../speed-humps.js';

W.setData(data);W.prepRoads();
const {ground,D}=W,roads=W.roads.slice(),{nearRoad,roadH}=roadIndex(roads);
const ring=W.pts(D.estate[0]),inside=(x,z)=>W.inside(ring,x,z);
const cars=D.items.filter(([x,z,k])=>k===4&&innerCut(x/10,z/10,48))
  .map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100})).concat(innerCars());

test('only interior cells south of the guardhouse change, with every triangle inside',()=>{
  const k=(x,z)=>(x+2350)/12+(z+1900)/12*392;
  const touched=new Map();
  const H=new Proxy(W.terr.H.slice(),{set:(a,i,y)=>{
    const x=i%392*12-2350,z=Math.floor(i/392)*12-1900;
    touched.set(i,[x,z]);a[i]=y;return true;
  }});
  innerStreetGrade(H,k);
  assert.equal(touched.size,11);
  for(const [i,[x,z]] of touched){
    assert.ok(x>=914&&x<=950&&[-448,-436,-400].includes(z));
    assert.equal(H[i],W.terr.H[i]);
    for(let j=-12;j<=12;j++)for(let l=-12;l<=12;l++)assert.ok(inside(x+j,z+l));
  }
  const stale={...D,roads:D.roads.with(48,null)};
  assert.equal(innerFuningPlan(stale),stale);
  assert.ok(D.innerFuning);
  for(const [x,z,k] of D.items){
    if(k>2)continue;
    const d=innerStation(x/10,z/10),t=innerOffset(x/10,z/10);
    if(d<44.1||d>90.65||t<4.25||t>11.56)continue;
    assert.ok(inside(x/10,z/10)&&t>10.97);
  }
});

test('the two local approaches have gentle crossfall under both wheel tracks',()=>{
  for(const [i,start,maxSlope,maxCross] of [[690,149,.108,.034],[691,210,.099,.04]]){
    const r=roads[i];
    const h=(d,t)=>{const [x,z,u,v]=W.at(r,d);return ground(x-t*v,z+t*u)};
    for(let d=start;d<=r.len-2;d+=.25){
      assert.ok(Math.abs(h(d,r.w/2)-h(d,-r.w/2))/r.w<maxCross);
      for(const t of [-r.w/2,0,r.w/2])assert.ok(Math.abs(h(d,t)-h(d+2,t))/2<maxSlope);
    }
  }
});

test('both rubber strips give two distinct impacts in either direction',()=>{
  const crossings=[];
  for(const [r,positions] of zebraCrossings(roads))
    for(const d of positions)crossings.push([...W.at(r,d).slice(0,2),r.w/2]);
  const bands=speedHumps(roads,roadH,crossings).filter(s=>s.r.i===690||s.r.i===691);
  assert.equal(bands.length,2);
  const lift=humpField(bands);
  for(const s of bands)for(const sign of [-1,1]){
    assert.ok(s.diagonal&&!s.table&&inside(s.x,s.z));
    const h=Math.atan2(s.tx,-s.tz);
    let hits=0;
    const wheel=wheelResponse(lift,()=>hits++);
    for(let d=-3;d<4;d+=.575)
      wheel({x:s.x+d*sign*s.tx,z:s.z+d*sign*s.tz,h},.05);
    assert.equal(hits,2);
  }
});

test('twelve cars sit perpendicular to the run, with the lamp and live lane clear',()=>{
  assert.equal(cars.length,12);
  assert.ok(!D.items.some(([x,z,k])=>k===2&&x===9535&&z===-4580));
  assert.ok(D.items.some(([x,z,k])=>k===2&&x===9511&&z===-4596));
  for(const [i,a] of cars.entries()){
    assert.ok(!blocksTravelLane(a.x,a.z,roadH,a.s));
    for(const b of cars.slice(i+1))assert.ok(Math.hypot(b.x-a.x,b.z-a.z)>2.62);
    assert.ok(Math.abs(innerStation(a.x,a.z)-80.02)>2);
    for(const w of [-1.2,1.2])for(const d of [-2.6,2.6]){
      const x=a.x+Math.sin(a.s)*d+Math.cos(a.s)*w,z=a.z+Math.cos(a.s)*d-Math.sin(a.s)*w;
      assert.ok(inside(x,z)&&innerOffset(x,z)>4.36&&innerOffset(x,z)<10);
      assert.ok(nearRoad(x,z,r=>r.c<8).e>.12);
      assert.equal(innerLift(x,z),.151);
    }
  }
});

for(const compact of [true,false])test('plates, shoulder and pavement ramps align in '+(compact?'compact':'full'),()=>{
  const signs=[],furniture=[];
  for(const key of ['road','lane','pave','kerb','plain','metal','paint'])W.mats[key]=new T.MeshBasicMaterial();
  const check=(_,x,y,z)=>assert.ok(inside(x,z)&&z> -467&&Number.isFinite(y));
  const site={...W,cyl:check,box:check,solid:(x,z)=>furniture.push([x,z]),
    sign:(...args)=>{check(...args);signs.push(args)}};
  try{
    W.roads.splice(0,W.roads.length,roads[48]);
    W.makeRoads([],compact);
    const deck=W.buf('lane',971,-440),kerb=W.buf('kerb',971,-440);
    const [start,index,edge,side]=[deck.nv,deck.ni,kerb.nv,kerb.ni];
    const items=innerFuning(site);
    // The existing material batches may already contain road vertices.
    // No face can index an earlier road or the following paved returns.
    assert.equal(deck.nv-start,54*8);
    assert.equal(deck.ni-index,53*7*6);
    for(const [b,v,i,width] of [[deck,start,index,8],[kerb,edge,side,6]]){
      const count=width===8?7:3;
      const indices=b.I.subarray(i,i+53*count*6);
      assert.equal(new Set(indices).size,54*width);
      assert.ok(indices.every(k=>k>=v&&k<v+54*width));
      for(let j=0;j<indices.length;j+=6){
        const [a,b,c,d,e,f]=indices.subarray(j,j+6);
        assert.ok(b-a===width&&c===b+1&&a===d&&e===c&&f===a+1);
      }
    }
    assert.ok(furniture.some(([x,z])=>x===952.02&&z===-457.19));
    assert.ok(items.every(p=>inside(p.x,p.z)&&p.z> -467));
    assert.ok(furniture.every(([x,z])=>inside(x,z)&&nearRoad(x,z,r=>r.c<8).e>.6));
    assert.ok(signs.some(([text])=>text==='请勿开远光灯'));
    assert.equal(signs.filter(a=>a.at(-1).draw).length,3);
    const scene=new T.Scene();W.flush(scene);
    const X=[],Z=[];
    for(const {x,z,s} of cars)for(const w of [-.84,.84])for(const d of [-1.49,1.63]){
      X.push(x+Math.sin(s)*d+Math.cos(s)*w);Z.push(z+Math.cos(s)*d-Math.sin(s)*w);
    }
    for(let d=42.1;d<93;d+=.2)for(const t of [4.51,5.86]){
      const [x,z]=innerPoint(d,t);X.push(x);Z.push(z);
    }
    for(let d=0;d<=42;d+=.25){
      const [x,z]=innerPoint(d,5);
      assert.equal(innerCut(x,z,48),false);
    }
    const Y=parkingHeights(X,Z,scene,W.mats,ground);
    for(let i=0;i<X.length;i++){
      const x=X[i],z=Z[i];
      assert.ok(Math.abs(Y[i]-ground(x,z)-innerLift(x,z))<.02,[i,x,z,Y[i]-ground(x,z)]);
    }
  }finally{W.roads.splice(0,W.roads.length,...roads)}
});

import {hillWalk} from '../funing-walk.js';

test('the interior turn passes behind all twelve cars with a continuous walking surface',()=>{
  let last;
  for(let i=350;i<=990;i++){
    const [x,z,u,v]=hillWalk(i/10,1);
    const [a,b,U,V]=hillWalk(i/10,-1);
    assert.ok(inside(x,z)&&a===x&&b===z&&U===-u&&V===-v);
    const d=innerStation(x,z),t=innerOffset(x,z);
    if(d>44.1&&d<90.65)assert.ok(t>=10.4);
    if(d>41.7&&d<92.9)assert.ok(innerLift(x,z)>.14,String(d));
    if(last)assert.ok(Math.hypot(x-last[0],z-last[1])<.12);
    last=[x,z];
  }
});

import {fuxiangWalk} from '../funing-walk.js';

test('Fifth and Sixth Street pairs stay inside the kerb and ease past the angled parking',()=>{
  for(const i of [690,691])for(const side of [-1,1]){
    const r=roads[i];
    let last;
    for(let d=5;d<r.len-5;d+=.1){
      const {offset,turn}=fuxiangWalk(i,d,side);
      assert.ok(offset+turn+.29<=r.w/2);
      if(last)assert.ok(Math.abs(offset-last)<.016);
      last=offset;
      const [x,z,u,v]=W.at(r,d);
      assert.ok(inside(x-v*side*offset,z+u*side*offset));
    }
  }
  assert.ok(!D.items.some(([x,z,k])=>x===9669&&z===-4175&&k===2));
  assert.ok(D.items.some(([x,z,k])=>x===9654&&z===-4186&&k===2));
  assert.ok(D.items.some(([x,z,k])=>x===9652&&z===-4196&&k===2));
});
