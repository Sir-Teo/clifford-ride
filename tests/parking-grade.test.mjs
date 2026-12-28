import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import {parkingGrade} from '../parking-grade.js';
import {carLow} from '../models.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const all=W.roads.slice();
const streets=[[474,244,374],[624,37,133],[19,164,271]];
const raw=Float32Array.from(data.terrain.h,h=>h/20),H=raw.slice();
const bays=[...parkingGrade(W.D,{...W.terr,H},W.box)];

test('hill parking corrections stay local and reject different street and terrain data',()=>{
  // Eighteen generic bays in the graded part of the 12–15座 bend are
  // now in the photographed forecourts. Restore their original mouths
  // here to check that the same 60 positions still have grade support.
  const old=[[7014,7454,53],...data.bays.filter(([x,z])=>x>=7051&&x<=7338&&z>=7521&&z<=8772)];
  assert.equal(old.length,18);
  assert.ok(old.every(t=>!W.D.bays.includes(t)));
  assert.equal(bays.length,42);
  assert.equal(parkingGrade({...W.D,bays:W.D.bays.concat(old)},
    {...W.terr,H:raw.slice()},W.box).size,60);
  assert.equal(H.filter((h,i)=>h!==raw[i]).length,194);
  const other=raw.slice(),terrain={...W.terr,H:other};
  const roads=data.roads.map(r=>[...r.slice(0,5),r[5].concat(1)]);
  assert.equal(parkingGrade({roads},terrain,W.box).size,0);
  assert.equal(parkingGrade(data,{...terrain,step:8},W.box).size,0);
  assert.deepEqual(other,raw);
});

test('the parking rows keep the uphill approach without leaning into the kerb',()=>{
  const current=W.terr.H;
  try{
    for(const [id,start,end] of streets){
      const road=all[id];
      function slope(grid){
        W.terr.H=grid;
        let cross=0,grade=0;
        for(let d=start;d<end;d++){
          const [x,z,u,v]=W.at(road,d),w=road.w/2;
          const h=(a,b)=>W.ground(x+a*u+b*v,z+a*v-b*u);
          cross=Math.max(cross,Math.abs(h(0,w)-h(0,-w))/road.w);
          grade=Math.max(grade,Math.abs(h(2,0)-h(-2,0))/4);
        }
        return {cross,grade};
      }
      const before=slope(raw),after=slope(current);
      assert.ok(before.cross>.1&&after.cross<.04);
      assert.ok(after.grade>.04&&after.grade<.13);
    }
  }finally{W.terr.H=current}
});

for(const compact of [true,false])test('parking aprons and lanes support tyres in '+(compact?'compact':'full')+' mode',()=>{
  for(const key of ['road','lane','kerb','pave','paint','plain'])W.mats[key]=new T.MeshBasicMaterial();
  W.roads.splice(0,W.roads.length,...streets.map(([id])=>all[id]));
  const scene=new T.Scene();
  W.makeRoads(bays,compact);
  W.flush(scene);
  // Include transitions either side of the rows where broad triangles
  // formerly cut through the hillside.
  const X=[],Z=[];
  for(const [id,start,end] of [[474,180,440],[624,0,190],[19,80,320]]){
    const r=all[id];
    for(let d=start;d<end;d+=.5){
      const [x,z,u,v]=W.at(r,d);
      for(let a=-r.w/2+.15;a<r.w/2;a+=.25){X.push(x+a*v);Z.push(z-a*u)}
    }
  }
  const Y=parkingHeights(X,Z,scene,{lane:W.mats.lane},W.ground);
  assert.ok(Y.every((h,i)=>h-W.ground(X[i],Z[i])>.015));
  const a=bays.map(([X,Z,A])=>({x:X/10,z:Z/10,s:A/100}));
  const m=new Float32Array(a.length*16),tyres=[];
  a.forEach(({x,z,s},i)=>new T.Matrix4().makeRotationY(s).setPosition(x,0,z).toArray(m,i*16));
  poseParkedCars({a,m},Array(8).fill([carLow().g]),scene,W.mats,W.ground);
  a.forEach(({x,z},i)=>{
    const mat=new T.Matrix4().fromArray(m,16*i);
    assert.ok(Math.abs(mat.elements[12]-x)<.0001&&Math.abs(mat.elements[14]-z)<.0001);
    for(const u of [-.82,.82])for(const v of [-1.35,1.35])tyres.push(new T.Vector3(u,0,v).applyMatrix4(mat));
  });
  const heights=parkingHeights(tyres.map(p=>p.x),tyres.map(p=>p.z),scene,W.mats,W.ground);
  const gaps=tyres.map((p,i)=>Math.abs(p.y-heights[i]));
  const mean=gaps.reduce((a,b)=>a+b)/gaps.length;
  assert.ok(mean<.002&&gaps.every(g=>g<.015));
  assert.ok(a.every((_,i)=>Math.abs(m[i*16+1])<.15&&Math.abs(m[i*16+9])<.15));
});
