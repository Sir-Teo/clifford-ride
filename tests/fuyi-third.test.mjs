import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {thirdStreet} from '../fuyi-third.js';
import {byThirdStreet,thirdStripe} from '../fuyi-crossings.js';
import {zebraCrossings,warningStrip} from '../tactile.js';
import {speedHumps,humpField} from '../speed-humps.js';
import {roadIndex} from '../navigation.js';
import {roadCell} from '../road-surface.js';
import {parkingHeights} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,r=roads[224],stripe=628.90,marks=zebraCrossings(roads);

test('Third Street uses one eastern zebra, its raised landing and a separate painted table',()=>{
  assert.ok(byThirdStreet(roads));
  const stale=roads.with(490,{...roads[490],p:[[0,0]]});
  assert.ok(!byThirdStreet(stale)&&!zebraCrossings(stale).get(r)?.includes(thirdStripe));
  assert.ok(marks.get(r).includes(thirdStripe));
  assert.ok(Math.abs(W.at(r,thirdStripe)[1]-stripe)<.002);
  const west=roads[649],clear=()=>false;
  assert.ok(!marks.get(west).some(d=>Math.abs(W.at(west,d)[1]-stripe)<10));
  assert.equal(warningStrip(r,thirdStripe,1,clear,clear)?.length,4);
  assert.equal(warningStrip(r,thirdStripe,-1,clear,clear),undefined);
  const cross=[];
  for(const [road,ds] of marks)for(const d of ds)cross.push([...W.at(road,d).slice(0,2),road.w/2]);
  const all=speedHumps(roads,roadIndex(roads).roadH,cross);
  const tables=all.filter(t=>t.r===r&&Math.abs(t.z-stripe)<12);
  assert.equal(tables.length,1);
  const [t]=tables,lift=humpField(all);
  assert.ok(t.centred&&t.table&&t.count===12&&Math.abs(t.z-634.1)<.002);
  for(const v of [-3.8,0,3.8]){
    assert.equal(lift(...t.point(0,v)),.05);
    assert.equal(lift(...t.point(5.202,v)),0);
  }
});

test('the two-faced pointer, lit median and west row leave a clear through path',()=>{
  const words=[],walls=[],boxes=[],batch=new W.Buf();
  const g=new Proxy({fillText:t=>words.push(t)},{get:(o,k)=>o[k]??(()=>{})});
  thirdStreet({...W,V:(...p)=>p,buf:()=>batch,box:(...b)=>boxes.push(b),cyl(){},beam(){},
    sign:(t,x,y,z,a,w,h,o)=>o.draw(g,1,1),solid:(...args)=>walls.push(args)});
  assert.deepEqual(words,['康怡 3','KANGYI','康怡 3','KANGYI']);
  assert.equal(walls.length,10);
  assert.ok(walls.some(([x,z])=>Math.abs(x+500.53)<.001&&z===646.63));
  assert.ok(walls.some(([x,z])=>x===-483.4&&z===633.37));
  assert.equal(boxes.filter(([k,x,y,z,w])=>k==='white'&&z===633.37&&w===.462).length,2);
  const cars=D.fuyiCourt.cars.filter(t=>t[1]>6190&&t[1]<6500);
  assert.equal(cars.length,11);
  assert.equal(cars.filter(t=>D.qiBays.paint.get(t).samplePaint).length,6);
  assert.deepEqual(cars.slice(-3).map(t=>[t[0],t[1],t[3]]),
    [[-4965,6361,0],[-4965,6423,0],[-4965,6485,0]]);
  for(const [x,z,w,d] of walls)assert.ok(x+w/2< -497||Math.abs(stripe-z)>1.6+d/2);
  for(const [,z,,yaw] of cars)assert.ok(Math.abs(stripe-z/10)>1.6+(yaw?1.05:2.55));
});

for(const compact of [false,true])test('the stripe crosses both apron seams flush in '+(compact?'compact':'full'),()=>{
  const scene=new T.Scene(),X=[],Z=[];
  for(const k of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[k]=new T.MeshBasicMaterial();
  W.makeRoads([],compact);
  W.flush(scene);
  for(const z of [stripe-.69,stripe,stripe+.69])for(let x=-493;x< -470.86;x+=.15){
    X.push(x);
    Z.push(z);
  }
  const y=parkingHeights(X,Z,scene,W.mats,W.ground);
  const west=roads[649];
  for(const [i,Y] of y.entries()){
    const x=X[i],z=Z[i],h=Y-W.ground(x,z);
    // The compact west lane spans the slope in one triangle pair.
    if(x< -487.76){
      const [a,b,u,v]=W.at(west,3*Math.floor((z+873.04)/3)+1.5);
      const cell=roadCell((q,j)=>[a+u*q-v*j,b+v*q+u*j],west.w,W.ground,compact);
      const q=u*(x-a)+v*(z-b),j=u*(z-b)-v*(x-a);
      assert.ok(Math.abs(Y-cell(q,j,.15)[1])<.001,[x,z,h].join());
    }else assert.ok(Math.abs(h-.148)<.025,[x,z,h].join());
    if(Z[i-1]===z)assert.ok(Math.abs(y[i]-y[i-1])<.015,[x,z,y[i]-y[i-1]].join());
  }
});
