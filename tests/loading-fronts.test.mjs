import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {warehouseSite} from '../warehouse-fronts.js';
import {freightPoint,freightLift} from '../freight-gate.js';
import {loadingSite,loadingShell,loadingTop,loadingFronts,loadingLift} from '../loading-fronts.js';

W.setData(data);
W.prepRoads();
const tops=roofs.filter(t=>loadingShell(t,W.D));
const hall=(u,d)=>{
  const w=Math.hypot(110.9,15.6);
  return [1258.4+(-110.9*u+15.6*d)/w,-528+(-15.6*u-110.9*d)/w];
};

test('only the two adjoining export rings get a common platform datum and lowered ridge',()=>{
  assert.equal(loadingSite(data),data);
  assert.equal(loadingSite(W.D),W.D);
  assert.equal(tops.length,2);
  for(const [i,t] of tops.entries()){
    const n=5363+i;
    assert.deepEqual(t.p,W.pts(data.buildings[n][4]).reverse());
    const changed={...data,buildings:data.buildings.slice()};
    changed.buildings[n]=structuredClone(changed.buildings[n]);
    changed.buildings[n][4][0]++;
    const before=warehouseSite(changed);
    assert.equal(loadingSite(before),before);
    const moved=structuredClone(t);
    moved.p[2][0]+=.1;
    assert.equal(loadingTop(moved,W.D,W.ground),undefined);
    const {lo,top}=loadingTop(t,W.D,W.ground);
    assert.ok(Math.abs(lo-t.lo)<.006&&Math.abs(top-t.top)<.006);
    assert.ok(Math.abs(lo-17.3)<.036);
    for(let u=0;u<1.001;u+=.01)for(let v=0;v<1.001;v+=.02){
      const [a,b,c,d]=t.p;
      const p=[0,1].map(i=>(1-v)*((1-u)*a[i]+u*b[i])+v*((1-u)*d[i]+u*c[i]));
      assert.ok(W.ground(...p)+2.5<t.top-(i?.65:.92));
    }
  }
});

test('trees and generated parking stay off the staging lines and the approach to the doors',()=>{
  for(const [X,Z,k] of W.D.items){
    if(k===3||X<11000||X>13000||Z< -6100||Z> -5100)continue;
    if(k<3)assert.ok(!['12381,-5896','11426,-5990','11304,-5882'].includes([X,Z].join()));
    for(const [i,t] of tops.entries()){
      const [x,z]=t.p[i?0:3],[a,b]=t.p[i?1:0],w=Math.hypot(a-x,b-z);
      const u=((X/10-x)*(a-x)+(Z/10-z)*(b-z))/w;
      const v=((Z/10-z)*(a-x)-(X/10-x)*(b-z))/w;
      assert.ok(u<=0||u>=w||v<=0||v>=30);
    }
  }
});

function build(compact){
  const batches={},boxes=[],stops=[],numbers=[],tires=[],mats={flatpaint:{}};
  let beams=0;
  const gradient=()=>({addColorStop(){}}),night=[];
  const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,fillText:s=>numbers.push(s)},
    {get:(t,k)=>t[k]??(()=>{})});
  const site=loadingFronts({...W,tops,mats,night,buf:k=>batches[k]??=new W.Buf(),
    cv:(width,height)=>[{width,height},ctx],tx:x=>x,V:(...p)=>p,at:(...p)=>p,
    box:(...p)=>boxes.push(p),put:(m,g,p)=>tires.push([g.index.count/3,...p]),
    beam(){beams++},solid:(...p)=>stops.push(p)},compact);
  return {batches,boxes,stops,numbers,tires,mats,beams,site,night};
}
const lite=build(true),full=build(false);

test('24 red discs, two black seals, cargo bodies and deck obstacles agree across modes',()=>{
  assert.deepEqual(lite.stops,full.stops);
  assert.ok(full.boxes.length>lite.boxes.length);
  for(const {batches,boxes,stops,numbers,tires,mats,beams,night} of [lite,full]){
    assert.equal(stops.length,5);
    assert.equal(mats.dockSheet.map.image,null);
    mats.dockSheet.onBeforeRender(null,null,{position:{x:1215,y:21,z:-553}});
    assert.deepEqual(mats.dockSheet.map.image,{width:512,height:448});
    assert.equal(batches.dockStrip.nv,8*4);
    assert.equal(night[0][0],mats.dockStrip);
    assert.deepEqual(numbers,Array.from({length:24},(_,i)=>String(i+1).padStart(2,'0')));
    const sheet=batches.dockSheet,discs=new Set();
    for(let i=0;i<sheet.nv;i+=4){
      const u=sheet.U[2*i]*512,v=(1-sheet.U[2*i+1])*448;
      if(v>256)discs.add(Math.floor(u/64)+8*Math.floor((v-256)/64)+1);
    }
    assert.deepEqual([...discs].sort((a,b)=>a-b),numbers.map(Number));
    assert.equal(boxes.filter(b=>b[4]===3.28&&b[5]===.563).length,2);
    assert.equal(boxes.filter(b=>b[4]===2.54).length,2);
    assert.equal(tires.length,43);
    for(const [,x,y,z,w,h,d] of boxes)assert.ok(Number.isFinite(x+y+z)&&Math.min(w,h,d)>0);
    for(const [x,z,w,d,yaw] of stops)
      for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
        const a=x+u*Math.cos(yaw)+v*Math.sin(yaw),b=z-u*Math.sin(yaw)+v*Math.cos(yaw);
        assert.ok(W.roadGap(a,b)>5);
      }
    let triangles=12*(boxes.length+beams)+tires.reduce((s,[n])=>s+n,0);
    for(const b of Object.values(batches)){
      assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
      assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
      triangles+=b.ni/3;
    }
    assert.ok(triangles<20000,triangles);
  }
});

test('the wheel plane follows every clipped terrain triangle, the gate apron and grate',()=>{
  assert.equal(loadingLift(1190,-560),0);
  assert.deepEqual(lite.site,full.site);
  const {site,batches:{lane,flatpaint,metal}}=full;
  const lift=(s,v)=>loadingLift(...freightPoint(s,v),site);
  // The rear parking aisle reaches the gate without spilling into the shed.
  for(let v=-72;v<=-40;v++){
    for(let s=-65;s<=-12;s++)assert.equal(lift(s,v),.085);
    assert.equal(lift(-73,v),0);
  }
  for(let v=-72;v<=0;v+=.25)assert.equal(lift(-18,v),.085);
  for(let v=-69;v<64;v+=.4)
    for(let s=-16;s<=0;s+=.5)
      assert.ok(Math.max(lift(s,v),freightLift(...freightPoint(s,v)))>=.085);
  for(const [s,v] of [[-52,-32],[11,-66],[49,56],[-17,62],[-14.02,0]])
    assert.equal(lift(s,v),.085);
  for(const [s,v] of [[-54,-31],[13,-66],[50,58],[-11,0],[-2,-71],[0,65]])
    assert.equal(lift(s,v),0);
  for(let i=0;i<lane.ni;i+=3){
    const [x,y,z]=[0,1,2].map(j=>(lane.P[lane.I[i]*3+j]+lane.P[lane.I[i+1]*3+j]+lane.P[lane.I[i+2]*3+j])/3);
    assert.ok(Math.abs(y-W.ground(x,z)-.085)<.0001);
    assert.equal(loadingLift(x,z,site),.085);
  }
  for(let i=0;i<flatpaint.nv;i++){
    const [x,y,z]=flatpaint.P.slice(i*3,i*3+3);
    assert.ok(Math.abs(y-W.ground(x,z)-.096)<.0001);
    assert.equal(loadingLift(x,z,site),.085);
  }
  assert.equal(metal.nv,68*4);
  for(let i=0;i<60;i++){
    assert.equal(loadingLift(...hall(60.80+i*.2,6.79),site),.085+.011);
    assert.equal(loadingLift(...hall(60.91+i*.2,6.79),site),.085+.006);
    assert.equal(loadingLift(...hall(60.80+i*.2,7),site),.085);
  }
});
