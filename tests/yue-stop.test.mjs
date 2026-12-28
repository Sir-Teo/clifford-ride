import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {yueLoop,yueParking,yueStopClear,yueStop,yueStopCars,yueCrossing} from '../yue-stop.js';
import {zebraCrossings} from '../tactile.js';
import {crossingSites} from '../crossing-sites.js';
import {spatialHash,roadIndex,blocksTravelLane} from '../navigation.js';
import {parkingHeights} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const r=W.roads[20],estate=W.pts(W.D.estate[0]),cars=yueStopCars(),{roadH}=roadIndex(W.roads);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z),[x,z].join());

test('the bus bay leaves both ends of the 月明轩 crossing open',()=>{
  assert.ok(yueLoop(r)&&!yueLoop({...r,w:6}));
  assert.ok(zebraCrossings(W.roads).get(r).includes(yueCrossing));
  const things=spatialHash(8),[x,z]=W.at(r,yueCrossing);
  for(const t of cars){
    assert.ok(!blocksTravelLane(t.x,t.z,roadH,t.s));
    things.put(t.x-1.5,t.z-1.5,t.x+1.5,t.z+1.5,t);
    for(const q of cars)if(t!==q)assert.ok(Math.hypot(q.x-t.x,q.z-t.z)>2.84);
  }
  assert.ok(crossingSites(W.roads,()=>false,things,roadH).get(r).includes(yueCrossing));
  assert.equal(W.D.items.filter(([x,z,k])=>k===4&&yueStopClear({x:x/10,z:z/10,k})).length,6);
  assert.ok(!yueParking(x,z));
  assert.equal(cars.length,20);
  for(let d=-2;d<=2;d+=.125){
    const [a,b,u,v]=W.at(r,yueCrossing+d);
    for(const t of [-5.05,5.05])assert.ok(!yueParking(a-v*t,b+u*t,.3));
  }
});

test('the shelter, poster cases, edging, bumpers and priority signs stay inside Qifu',()=>{
  const walls=[],signs=[],parts=[],batches={};
  yueStop({...W,box:(m,x,y,z,w,h,d,c,angle=0)=>{
    assert.ok(Number.isFinite(y)&&w>0&&h>0&&d>0);
    parts.push(c);
    for(const i of [-w/2,w/2])for(const j of [-d/2,d/2])
      inside(x+i*Math.cos(angle)+j*Math.sin(angle),z-i*Math.sin(angle)+j*Math.cos(angle));
  },buf:m=>batches[m]??=new W.Buf(),solid:(...p)=>walls.push(p),
    cyl:(_,x,y,z)=>inside(x,z),sign:(...args)=>signs.push(args)});
  assert.equal(parts.filter(c=>c==='#357673').length,12);
  assert.equal(parts.filter(c=>c==='#235489').length,2);
  assert.equal(signs.length,2);
  assert.ok(Math.abs(signs[0][4]+Math.PI-signs[1][4])<.001);
  for(const {P,nv} of Object.values(batches))
    for(let i=0;i<nv;i++)inside(P[3*i],P[3*i+2]);
  const [X,Z,tx,tz]=W.at(r,511.5);
  for(const [x,z] of walls){
    inside(x,z);
    if(W.roadGap(x,z)<0){
      assert.ok(Math.abs((x-X)*tx+(z-Z)*tz)<2.5);
      assert.ok((z-Z)*tx-(x-X)*tz>3);
    }
  }
});

for(const compact of [true,false])test((compact?'compact':'full')+' paved bays support four tyre positions and stay clear of the travel lane',()=>{
  const scene=new T.Scene(),materials={};
  for(const m of ['road','lane','kerb','pave','paint','plain'])materials[m]=W.mats[m]=new T.MeshBasicMaterial();
  const others=W.roads.slice();
  try{
    W.roads.splice(0,W.roads.length,r);
    W.makeRoads([],compact);
    yueStop({...W,roads:others,cyl(){},solid(){},sign(){},box(){}});
    W.flush(scene);
  }finally{W.roads.splice(0,W.roads.length,...others)}
  const X=[],Z=[];
  for(const {x,z,s} of cars)for(const i of [-1.42,1.42])for(const j of [-.84,.84]){
    const a=x+Math.sin(s)*i+Math.cos(s)*j,b=z+Math.cos(s)*i-Math.sin(s)*j;
    assert.ok(yueParking(a,b));
    assert.ok(W.roadGap(a,b)>.9);
    X.push(a);Z.push(b);
  }
  const heights=parkingHeights(X,Z,scene,materials,W.ground);
  for(let i=0;i<X.length;i++){
    const err=heights[i]-W.ground(X[i],Z[i])-.126;
    assert.ok(Math.abs(err)<.054,[X[i],Z[i],err].join());
  }
});
