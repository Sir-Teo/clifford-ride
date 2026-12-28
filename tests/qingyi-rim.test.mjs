import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {seg,roadIndex,blocksTravelLane} from '../navigation.js';
import {parkingHeights} from '../parking-pose.js';
import {qingyiBayBlocked} from '../qingyi-lanes.js';
import {rimPlan,rimLift,rimCut} from '../qingyi-rim.js';

W.setData(data);W.prepRoads();
const {D,roads}=W,{roadH}=roadIndex(roads),estate=W.pts(data.estate[0]);
const cars=D.qiRim.cars;
const point=([X,Z,,A],u,v)=>{
  const c=Math.cos(.01*A),s=Math.sin(.01*A);
  return [X/10+c*u+s*v,Z/10+c*v-s*u];
};
test('the western access opens on the existing 青怡 kettle loop',()=>{
  for(const x of [-384,-260])for(const z of [-299,-194]){
    assert.ok(W.inside(estate,x,z));
    for(const [i,a] of estate.entries())assert.ok(seg(x,z,a,estate[(i+1)%estate.length])[0]>193);
  }
  assert.deepEqual(D.roads[68],data.roads[68]);
  assert.equal(roads[68].p.length,37);
  assert.equal(rimPlan(D),D);
  const mismatch={...D,qiRim:null,roads:[]};
  assert.equal(rimPlan(mismatch),mismatch);
  assert.equal(cars.length,20);
  for(const x of [-353,-352,-351,-350])for(const z of [-250,-248,-247]){
    assert.equal(rimLift(x,z),.116);
    assert.ok(rimCut(x,z));
  }
  for(let j=0;j<60;j++){
    const a=Math.PI*j/30;
    assert.ok(rimCut(-314.5+Math.cos(a)*32.6,-242.45+Math.sin(a)*32.6));
  }
  assert.equal(rimCut(-351.6,-242.45),false);
});
test('four radial rows keep the footpath, junctions and buildings clear',()=>{
  const trees=D.items.filter(([x,z,k])=>k<4&&Math.abs(Math.hypot(x*.1+314.5,z*.1+242.45)-41)<5);
  const houses=data.buildings.map(t=>W.pts(t[4])).filter(p=>p.some(([x,z])=>x>-380&&x< -255&&z>=-300&&z< -185));
  for(const [X,Z,k] of trees){
    const x=X/10,z=Z/10;
    assert.equal(rimLift(x,z),0);
    for(const wall of houses){
      assert.ok(!W.inside(wall,x,z));
      for(let i=0;i<wall.length;i++)assert.ok(seg(x,z,wall[i],wall[(i+1)%wall.length])[0]>(k===2 ? .408 : 1.14));
    }
  }
  for(const car of cars){
    const [X,Z,,A]=car;
    assert.ok(D.qiBays.paint.has(car)&&D.items.includes(car));
    assert.ok(!qingyiBayBlocked(X/10,Z/10,A/100)&&!blocksTravelLane(X/10,Z/10,roadH,A/100));
    for(const u of [-1.2,0,1.2])for(let j=-5;j<=5;j++){
      const [x,z]=point(car,u,j*.52);
      assert.equal(rimLift(x,z),.143);
      assert.ok(W.roadGap(x,z)>.22);
      for(const p of houses)assert.ok(!W.inside(p,x,z));
      for(const [a,b] of trees)assert.ok(Math.hypot(a/10-x,b/10-z)>.68);
      for(const other of cars)if(other!==car){
        const [a,b,,d]=other,c=Math.cos(d/100),s=Math.sin(d/100),dx=x-a/10,dz=z-b/10;
        assert.ok(Math.abs(c*dx-s*dz)>1.3||Math.abs(s*dx+c*dz)>2.7);
      }
    }
  }
});
for(const compact of [false,true])test('all 80 additional tyre patches sit on the radial shoulders '+(compact?'in compact':'in full'),()=>{
  const scene=new T.Scene(),X=[],Z=[];
  for(const car of cars)for(const u of [-.93,.93])for(const v of [-1.65,1.65]){
    const [x,z]=point(car,u,v);
    X.push(x);Z.push(z);
  }
  for(const k of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[k]=new T.MeshBasicMaterial();
  W.makeRoads([],compact);W.flush(scene);
  const Y=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,y] of Y.entries())assert.ok(Math.abs(y-W.ground(X[i],Z[i])-.143)<.015);
});
