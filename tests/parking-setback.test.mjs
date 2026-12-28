import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {carLow} from '../models.js';
import {roadIndex,seg} from '../navigation.js';
import {obstructedParking} from '../parking-clearance.js';
import {setbackParking} from '../parking-setback.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const {roadH}=roadIndex(W.roads),roads=W.roads.slice();
// The 蝶舞, 青怡居, 海晴居 and 康怡居 side streets have dedicated clearance tests.
const bays=[...W.D.parkingMouth.keys()].filter(b=>!W.D.diewuBays.has(b)&&!W.D.kangyiBays.has(b)&&!W.D.qingyiBays?.has(b)&&!W.D.haiqingBays?.has(b));
const cars=W.D.items.filter(r=>r[2]===4);

test('a changed road or mismatched terrain skips its estimated parking overlay',()=>{
  const roads=data.roads.with(707,data.roads[705]);
  const h=data.terrain.h.with((-16+1900)/12*392+(1190+2350)/12,0);
  const source={...data,roads,terrain:{...data.terrain,h}};
  const H=W.terr.H.slice();
  assert.equal(setbackParking(source,{...W.terr,H},W.box,new Set()),source);
  assert.deepEqual(H,W.terr.H);
});

test('Yuxian and lakeside parking keeps the original kerb cuts and clears the lane',()=>{
  const shut=W.kerbCuts(bays),blocked=obstructedParking(W.D.items);
  const counts={};
  assert.ok(blocked(9528,1348)); // a tree occupies this slot
  assert.ok(data.bays.some(([x,z])=>x===9583&&z===1347));
  assert.ok(!cars.some(([x,z])=>x===9583&&z===1347));
  assert.ok(cars.some(([x,z])=>x===9593&&z===1365));
  for(const bay of bays){
    const [X,Z,A]=bay,[U,V]=W.D.parkingMouth.get(bay);
    const x=X/10,z=Z/10,s=Math.sin(A/100),c=Math.cos(A/100);
    assert.ok(!blocked(X,Z));
    assert.ok(cars.some(([u,v,,a])=>X===u&&Z===v&&Math.abs(Math.cos((a-A)/100))>.999));
    assert.ok(data.bays.includes(W.D.parkingMouth.get(bay)));
    const list=roadH.get(x,z).map(([a,b,r])=>[seg(x,z,a,b)[0],r]).sort(([a],[b])=>a-b);
    const [distance,r]=list[0];
    counts[r.i]=(counts[r.i]||0)+1;
    assert.ok(shut(U/10-2.7*s,V/10-2.7*c,r,-.05)&&distance>4.4);
    for(const u of [-2.6,2.6])for(const v of [-1.2,1.2]){
      const a=x+s*u+c*v,b=z+c*u-s*v;
      for(const [p,q,r] of roadH.get(a,b))assert.ok(seg(a,b,p,q)[0]>1.4,r.n);
    }
    for(const [p,q,r] of roadH.get(x,z)){
      if(r.c>=8)assert.ok(seg(x,z,p,q)[0]>r.w/2+3.35,r.n);
    }
    for(const b of W.D.buildings){
      const p=W.pts(b[4]);
      if(Math.hypot(p[0][0]-x,p[0][1]-z)>100)continue;
      for(let i=0;i<p.length;i++)assert.ok(seg(x,z,p[i],p[(i+1)%p.length])[0]>5.8);
    }
  }
  // Seven former mouths on 倚湖路 are now part of the fitted 13–15 courts.
  assert.deepEqual(counts,{624:8,707:12,708:3});
});

test('D district crossfall is distinct from longitudinal grade and preserves entrances',()=>{
  for(const [id,a,b] of [[707,28,280],[708,10,76]]){
    const r=roads[id];
    let cross=0;
    for(let d=a;d<b;d++){
      const [x,z,u,v]=W.at(r,d),h=t=>W.ground(x+v*t,z-u*t);
      cross=Math.max(cross,Math.abs(h(-r.w/2)-h(r.w/2))/r.w);
    }
    assert.ok(cross<.035);
  }
  for(const z of [116,128])for(let x=878;x<1180;x+=12){
    const k=(z+1900)/12*392+(x+2350)/12;
    assert.ok(Math.abs(W.ground(x,z)-data.terrain.h[k]/20)<.001);
  }
});

for(const compact of [true,false])test('moved bays support the car in '+(compact?'compact':'full')+' mode',()=>{
  for(const key of ['road','lane','pave','kerb','paint','plain'])W.mats[key]=new T.MeshBasicMaterial();
  W.roads.splice(0,W.roads.length,...[19,624,707,708].map(id=>roads[id]));
  const scene=new T.Scene();
  W.makeRoads(bays,compact);
  W.flush(scene);
  const a=bays.map(([x,z,s])=>({x:x/10,z:z/10,s:s/100}));
  const m=new Float32Array(16*a.length);
  a.forEach(({x,z,s},i)=>new T.Matrix4().makeRotationY(s).setPosition(x,0,z).toArray(m,i*16));
  poseParkedCars({a,m},Array(8).fill([carLow().g]),scene,W.mats,W.ground);
  const tyres=[];
  a.forEach((_,i)=>{
    const mat=new T.Matrix4().fromArray(m,16*i);
    for(const u of [-.82,.82])for(const v of [-1.35,1.35])tyres.push(new T.Vector3(u,0,v).applyMatrix4(mat));
  });
  const heights=parkingHeights(tyres.map(p=>p.x),tyres.map(p=>p.z),scene,W.mats,W.ground);
  const gaps=tyres.map((p,i)=>Math.abs(p.y-heights[i]));
  assert.ok(gaps.every(g=>g<.001));
});
