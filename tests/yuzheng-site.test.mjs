import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import d from '../data/world.json' with {type:'json'};
import {westCampus as site,yuzhengModel,onWestCampus} from '../yuzheng-site.js';
import {yuzhengLook,yuzhengViews,yuzhengDrive,yuzhengView} from '../yuzheng-ride.js';
import {makeYuzhengSchool} from '../yuzheng-school.js';
import {yuzhengGateLift,makeYuzhengGate} from '../yuzheng-gate.js';
import {siteBuildings} from '../hupan-site.js';

W.setData(d);W.prepRoads();
const {ground,D}=W;
test('nine fitted wings appear on the map only on the fitted export',()=>{
  const map=new Set(siteBuildings(D));
  assert.equal(D.yuzheng.plan.length,9);
  for(const b of D.yuzheng.plan){
    assert.ok(map.has(b));
    const p=W.pts(b[4]);
    assert.ok(p.every(([x,z])=>onWestCampus({x,z})));
  }
  assert.equal(yuzhengModel(D,W.terr,W.box),D);
  for(const i of [13,12,1049]){
    const changed={...d,roads:d.roads.with(i,[])};
    assert.equal(yuzhengModel(changed,W.terr,W.box),changed);
  }
  const changed={...d,buildings:[]};
  assert.equal(yuzhengModel(changed,W.terr,W.box),changed);
});

test('gallery, hall and gym match the planner, entrance remains closed to traffic',()=>{
  const tops=[],walls=[],groups={};
  const env={ground,tops,walls,rng:W.rng,lin:W.lin,buf:m=>groups[m]??=new W.Buf()};
  makeYuzhengSchool(env,site);
  assert.equal(tops.length,7);
  assert.equal(walls.length,28);
  for(const {p,top,lo,floors,yuzhengSchool:key} of tops){
    assert.equal(p,site[key]);assert.ok(top-lo>15);
    assert.ok(D.yuzheng.plan.some(b=>b[1]===floors&&b[4].every((v,i)=>p.flat()[i]*10===v)));
  }
  makeYuzhengGate(env,site);
  assert.ok(walls.some(([x,z,X,Z])=>x===X&&Math.abs(x+1266)<.5&&z> -38&&Z< -45));
  for(const g of Object.values(groups))for(let i=0;i<g.nv*3;i++)
    assert.ok(Number.isFinite(g.P[i]));
});

test('forecourt grade meets the road verge without changing the bicycle line',()=>{
  const r=W.roads[yuzhengDrive.road],lift=(x,z)=>yuzhengGateLift(x,z,ground,site);
  for(let i=0;i<r.len;i+=.2){
    const [x,z,u,v]=W.at(r,i);
    for(const k of [-2.75,0,2.75])assert.equal(lift(x+v*k,z-u*k),0);
  }
  for(const z of [-42,-39,-34]){
    let level=site.classBase+.03;
    for(let x=-1265;x<=-1245;x+=.1){
      const h=ground(x,z)+lift(x,z);
      assert.ok(Math.abs(h-level)<.124);
      level=h;
    }
  }
});

test('the ride looks into the inside of the bend and settles before arrival',()=>{
  for(const hash in yuzhengViews){
    const eye=yuzhengLook(hash,ground);
    assert.ok(Object.values(eye).every(Number.isFinite));
    assert.ok(eye.minD<eye.d);
  }
  assert.equal(yuzhengLook('#kangyi',ground),undefined);
  const len=W.roads[13].len-yuzhengDrive.start-yuzhengDrive.trim;
  assert.ok(len>180&&len<200);
  let last=0,min=0;
  for(let d=0;d<=len;d+=.1){
    const {pan,tilt}=yuzhengView(d,len-d);
    assert.ok(Math.abs(pan-last)<.014&&tilt<.55);
    last=pan;min=Math.min(min,pan);
  }
  assert.ok(min< -1&&Math.abs(last)<.01);
});

test('road 13 parking stands across from the teaching entrance',async()=>{
  const {shanBays}=await import('../shan-parking.js');
  // Three bays beyond the utility bank straddle the new 三街 opening.
  // Keep checking all 40 against the school and entrance ramp.
  const south=shanBays().filter(([x,z])=>x< -12400&&z<680);
  assert.equal(south.length,40);
  assert.equal(south.filter(([,z])=>z>500&&z<570).length,2);
  assert.equal(south.filter(([,z])=>z>640).length,1);
  for(const [x,z,s] of south)for(const l of [-2.9,2.9])for(const w of [-1.75,1.75]){
    const X=x/10+l*Math.sin(s/100)+w*Math.cos(s/100);
    const Z=z/10+l*Math.cos(s/100)-w*Math.sin(s/100);
    assert.ok(!onWestCampus({x:X,z:Z}));
    assert.equal(yuzhengGateLift(X,Z,ground,site),0);
  }
});

test('the reduced atlas copies the same five classroom light tiles as the full school',async()=>{
  const {MeshStandardMaterial}=await import('../lib/three.module.min.js');
  for(const divisor of [1,4]){
    const copies=[],stub=()=>{};
    const g=new Proxy({drawImage:(_,x,y,w,h)=>copies.push([x,y,w,h]),
      createLinearGradient:()=>({addColorStop:stub})},{get:(o,k)=>o[k]??stub});
    const env={ground,tops:[],walls:[],night:[],rng:W.rng,lin:W.lin,
      mats:{white:new MeshStandardMaterial()},buf:()=>({quad:stub}),tx:c=>({image:c}),
      cv:(w,h)=>[{width:w/divisor,height:h/divisor},g]};
    makeYuzhengSchool(env,site);
    makeYuzhengGate(env,site);
    assert.deepEqual(copies,[1,4,6,10,14].map(i=>[
      i%4*384/divisor,Math.floor(i/4)*256/divisor,384/divisor,256/divisor]));
    for(const key of ['yzGlass','yzGold','yzDisplay']){
      assert.ok(env.mats[key].map.image.width>0);
      assert.ok(env.night.some(([m])=>m===env.mats[key]));
    }
  }
});
