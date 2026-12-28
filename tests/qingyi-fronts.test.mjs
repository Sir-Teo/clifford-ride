import test from 'node:test';
import assert from 'node:assert/strict';
import {Texture} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import all from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {qingyiPaths} from '../qingyi-lanes.js';
import {compactQingyi,atQingyiDoor,qingyiDoorDetail} from '../qingyi-fronts.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);
const blocks=[370,371,372,409,419,420];
// Isolate 六街 here so the existing geometry limits stay specific to its
// six blocks. The combined number atlas is tested in qingyi-first.
const roofs=all.filter(t=>t.p.some(([x,z])=>x> -318&&z< -180&&z> -295));

function site(){
  const mesh={},boxes=[],text=[];
  const context={setTransform(){},fillRect(){},strokeRect(){},fillText:s=>text.push(s)};
  return {...W,mesh,boxes,text,tops:[],walls:[],fits:[],mats:{},night:[],
    cv:(w,h)=>[{width:w/4,height:h/4},context],tx:canvas=>new Texture(canvas),
    buf:m=>mesh[m]??=new W.Buf(),box:(...p)=>boxes.push(p)};
}
function checkPositions(s){
  for(const b of Object.values(s.mesh))for(let i=0;i<b.nv*3;i+=3){
    const x=b.P[i],z=b.P[i+2];
    assert.ok(Number.isFinite(b.P[i+1])&&W.inside(estate,x,z));
    assert.ok(x> -268&&x< -190&&z> -282&&z< -217);
  }
  for(const [,x,y,z] of [...s.fits,...s.boxes]){
    assert.ok(Number.isFinite(y)&&W.inside(estate,x,z));
    assert.ok(W.roadGap(x,z)>1);
  }
}

test('Six compact 青怡六街 profiles keep their exact outlines, numbers and five floors',()=>{
  const s=site();
  compactQingyi(s,roofs);
  assert.deepEqual(s.tops.map(t=>t.bi),blocks);
  assert.deepEqual(s.text,blocks.flatMap(i=>['祈福青怡六街',data.buildings[i][3].match(/\d+/)[0]]));
  const sheet=s.mats.qingyiNumber.map.image;
  assert.deepEqual([sheet.width,sheet.height],[384,64]);
  assert.equal(s.mesh.qingyiNumber.nv,6*4);
  assert.equal(s.mesh.foyer.nv,6*4*4);
  assert.ok(s.mesh.flowerRail.nv>6*2*4*5*4);
  assert.ok(Object.values(s.mesh).reduce((n,b)=>n+b.ni/3,0)<23000);
  assert.ok(s.fits.length<1200);
  for(const t of s.tops){
    const row=roofs.find(q=>q.p===t.p);
    assert.equal(row.floors,5);
    assert.equal(row.walkup,undefined);
    assert.equal(t.walkup.edge,t.qingyi.frontEdge);
    assert.equal(t.qingyi.roadIndex,78);
    assert.equal(t.qingyi.address,data.buildings[t.bi][3]);
    for(const [x,z] of t.p)assert.ok(W.inside(estate,x,z));
  }
  checkPositions(s);
});

test('Compact approaches reserve the same paths as full and leave all moved cars clear',()=>{
  const s=site();
  compactQingyi(s,roofs);
  const full=qingyiPaths(s.tops,{...W,items:W.D.items,buf:()=>({quad(){}})});
  const local=[];
  for(const [X,Z,k] of W.D.items){
    const t={x:X/10,z:Z/10,k};
    if(atQingyiDoor(t))local.push(t);
    if(t.x< -267||t.x> -190||t.z< -262||t.z> -237)continue;
    if(full(t))assert.ok(atQingyiDoor(t));
  }
  assert.ok(local.length&&local.every(t=>t.k===2));
  for(const [X,Z] of W.D.qingyiBays){
    const car={x:X/10,z:Z/10,k:4};
    assert.ok(!atQingyiDoor(car)&&!full(car));
  }
  const path=s.mesh.pave;
  for(let i=0;i<path.nv*3;i+=3){
    const [x,y,z]=path.P.subarray(i,i+3);
    assert.ok(Math.abs(y-W.ground(x,z)-.055)<.001);
    assert.ok(W.roadGap(x,z)>-.25);
  }
  for(const {walkup:e} of s.tops){
    for(const [x,z] of s.walls){
      const u=(x-e.x)*e.dx+(z-e.z)*e.dz,v=(x-e.x)*e.nx+(z-e.z)*e.nz;
      if(v>.05&&v<5)assert.ok(Math.abs(u)>1.4);
    }
  }
  const altered=roofs.map(t=>s.tops.some(o=>o.p===t.p)?{...t,floors:4}:t);
  const changed=site();
  compactQingyi(changed,altered);
  assert.equal(changed.tops.length,0);
  assert.ok(local.every(t=>!atQingyiDoor(t)));
});

test('Full and compact stair and rail detail share the same positions and stay off the gate',()=>{
  const s=site(),full=site();
  compactQingyi(s,roofs);
  qingyiDoorDetail(full,[...s.tops,{...s.tops[0],p:roofs[0].p}]);
  assert.equal(full.tops.length,0);
  assert.equal(full.walls.length,0);
  assert.equal(full.fits.length,6*4*2);
  assert.deepEqual(s.fits.slice(-full.fits.length),full.fits);
  for(const o of [s,full]){
    assert.equal(o.mesh.qingyiLantern.nv,6*5*4);
    assert.ok(o.night.some(([m,k])=>m===o.mats.qingyiLantern&&k>0));
  }
  assert.equal(full.mesh.walkupIron.nv,6*2*4);
  assert.ok(Object.values(full.mesh).reduce((n,b)=>n+b.ni/3,0)<6000);
  checkPositions(full);
});
