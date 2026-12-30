import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {serviceHallModel,serviceHall,serviceHallLift,atServiceHall} from '../service-hall.js';

test('the civic replacement is tied to the exact unnamed way, without changing source indices',()=>{
  const b=data.buildings[39],d=serviceHallModel(data);
  assert.equal(d.serviceHall,b);
  assert.equal(d.buildings,data.buildings);
  assert.equal(serviceHallModel(d),d);
  for(const r of [null,[...b.slice(0,3),'name',b[4],0],[1,6,1,'',[...b[4],1,1],0],
    [1,6,1,'',[b[4][0]+1,...b[4].slice(1)],0],[1,3,...b.slice(2)]]){
    const copy={buildings:{39:r}};
    assert.equal(serviceHallModel(copy),copy);
  }
});

W.setData(data);
W.prepRoads();
const p=W.pts(data.buildings[39][4]),before=structuredClone(p),parts=[],mesh={},solids=[];
const {lo,top,floors}=serviceHall({box:(...a)=>parts.push(a),buf:k=>mesh[k]??=new W.Buf(),
  solid:(...p)=>solids.push(p),ground:W.ground,lin:W.lin},p);
const lift=(x,z)=>serviceHallLift(x,z,W.ground);
const near=(v,w)=>assert.ok(Math.abs(v-w)<.002,v+' vs '+w);

test('four floors, one flat roof, lit glazing and continuous foundations',()=>{
  assert.equal(W.D.serviceHall,W.D.buildings[39]);
  assert.deepEqual(p,before);
  assert.equal(floors,4);
  near(top-lo,14.89);
  for(const [,x,y,z,w,h,d] of parts){
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);
    assert.ok(y+h<=top+.001);
  }
  for(const b of Object.values(mesh)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  }
  const wall=mesh.plain.P;
  for(let i=0;i<4;i++){
    const [x,z]=p[i];
    near(wall[i*3],x);
    near(wall[i*3+1],lo+14.25);
    near(wall[i*3+2],z);
    assert.ok(lo>W.ground(x,z)&&wall[13]<W.ground(x,z));
  }
  const seeds=new Set(),glass=mesh.dquPane;
  for(let j=0;j<glass.nv;j+=4)seeds.add(glass.C[4*j+3]);
  assert.ok(seeds.size>=50);
  assert.ok(parts.length*12+Object.values(mesh).reduce((s,b)=>s+b.ni/3,0)<2900);
});

test('north steps, landing and side ramp match the bicycle surface, clear of the street',()=>{
  const landing=parts.find(a=>a[4]===12.04),steps=parts.filter(a=>a[4]===7.64);
  assert.equal(solids.length,0);
  assert.equal(steps.length,7);
  let last=lo;
  for(const [,x,y,z,,h] of [landing,...steps]){
    near(W.ground(x,z)+lift(x,z),y+h);
    assert.ok(last>=y+h-.001&&last-y-h<.17);
    last=y+h;
  }
  const {P}=mesh.pave;
  for(let i=0;i<90*4;i++)assert.ok(W.roadGap(P[i*3],P[i*3+2])>4);
  // First 90 apron tiles are followed by the sloping ramp surface.
  const [a,b,c,d]=Array.from({length:4},(_,i)=>P.slice((360+i)*3,(361+i)*3));
  assert.ok(b[1]>a[1]&&(b[1]-a[1])/Math.abs(b[0]-a[0])<1/12);
  for(const t of [.01,.25,.5,.75,.99]){
    const [x,y,z]=[0,1,2].map(i=>((a[i]+d[i])*(1-t)+(b[i]+c[i])*t)/2);
    near(W.ground(x,z)+lift(x,z),y);
  }
  assert.equal(lift(-380,850),0);
  assert.equal(lift(-380,879),0);
  assert.equal(atServiceHall({x:-370,z:866,k:1}),true);
  assert.equal(atServiceHall({x:-370,z:866,k:3}),false);
  assert.equal(atServiceHall({x:-370,z:856,k:1}),false);
});

test('the street facade places five wide doors below three offset tiers of casements',()=>{
  function windows(m){
    const seen=[];
    for(let j=0;j<m.nv*3;j+=12){
      const [x,y,z]=m.P.slice(j,j+3);
      if(z<875&&x> -395&&x< -364&&m.P[j+7]-y>1.8)seen.push([x,y-lo]);
    }
    return seen;
  }
  assert.equal(windows(mesh.foyer).length,5);
  const tiers=[0,0,0];
  for(const [,y] of windows(mesh.dquPane))tiers[Math.floor((y-3.57)/3.46)]++;
  assert.deepEqual(tiers,[5,10,5]);
});
