import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {compactBanshan} from '../banshan-fronts.js';
import {hillsideDoors,hillsideLift} from '../banshan-entry.js';
import {lobbyIndex} from '../tower-entry.js';
import {makeBanshanGarden} from '../banshan-garden.js';

W.setData(data);
W.prepRoads();
const index=lobbyIndex(W.D,W.roads,W);
const tops=roofs.filter(t=>t.floors===32).map(t=>({...t}));
const pieces=[],labels=[],path=new W.Buf();
const site={...W,tops,box:(...b)=>pieces.push(b),sign:(...s)=>labels.push(s),buf:()=>path};
const doors=hillsideDoors(site,index);

test('Each numbered Banshan lobby opens to the corresponding path at the same stair height',()=>{
  assert.deepEqual(doors.map(e=>e.edge),[10,2,8]);
  assert.deepEqual(labels.map(s=>s[0]),['3栋','1栋','2栋']);
  assert.deepEqual(hillsideDoors(site),doors);
  assert.equal(labels.length,3);
  assert.equal(tops.filter(t=>t.lobby).length,3);
  assert.deepEqual(hillsideDoors({...site,D:{}}),[]);
  for(const e of doors){
    const stairs=pieces.filter(([m,x,y,z])=>m==='plain'&&y<e.low&&Math.hypot(x-e.x,z-e.z)<1.1);
    assert.ok(stairs.length>=3);
    for(const [,x,y,z,,h,d] of stairs){
      const a=x-e.dz*(d/2-.12),b=z+e.dx*(d/2-.12);
      const floor=W.ground(a,b);
      assert.ok(Math.abs(floor+hillsideLift(doors,a,b,W.ground)-Math.max(y+h,floor))<1e-5);
    }
    assert.equal(hillsideLift(doors,e.x-4*e.dz,e.z+4*e.dx,W.ground),.055);
    assert.equal(hillsideLift(doors,e.x+e.dz,e.z-e.dx,W.ground),0);
  }
});

test('Only three exact roof rings use the compact skyline, with two shared batches',()=>{
  const B=new W.Buf(),R=new W.Buf();
  const homes=tops.filter(t=>compactBanshan(t,B,R,W.lin));
  assert.equal(homes.length,3);
  for(const t of homes){
    assert.equal(compactBanshan({...t,p:t.p.slice().reverse()},B,R,W.lin),undefined);
    const face=compactBanshan(t,B,R,W.lin);
    t.p.forEach((_,i)=>assert.ok(face(i,t.lo-2)));
  }
  for(const mesh of [B,R]){
    assert.ok(mesh.nv>0&&mesh.P.subarray(0,mesh.nv*3).every(Number.isFinite));
    assert.ok(mesh.I.subarray(0,mesh.ni).every(i=>i<mesh.nv));
  }
  assert.ok((B.ni+R.ni)/3<1400);
  assert.ok(Math.max(...R.P.subarray(0,R.nv*3).filter((v,i)=>i%3===1))>homes[0].top+2.9);
});

test('Small profile keeps all garden stems, both swans and every collision edge',()=>{
  function draw(compact){
    const metal=new W.Buf(),pave=new W.Buf(),walls=[];
    const plants=makeBanshanGarden({...W,compact,walls,buf:m=>m==='metal'?metal:pave,
      box(){},sign(){},cyl(){},solid(){}});
    return {metal,pave,walls,plants};
  }
  const a=draw(true),b=draw(false);
  assert.deepEqual(a.walls,b.walls);
  assert.equal(a.pave.ni,b.pave.ni);
  assert.equal(a.plants.length,19*8);
  assert.deepEqual(a.plants.filter(t=>t.k<2),b.plants.filter(t=>t.k<2));
  assert.ok(a.metal.ni<b.metal.ni&&a.metal.ni/3<400);
  for(const {metal} of [a,b]){
    assert.ok(metal.I.subarray(0,metal.ni).every(i=>i<metal.nv));
    assert.ok(metal.P.subarray(0,3*metal.nv).every(Number.isFinite));
  }
});
