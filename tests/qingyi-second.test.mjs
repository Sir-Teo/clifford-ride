import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {secondPlan,secondLift,secondTable} from '../qingyi-second.js';
import {roadIndex,seg,blocksTravelLane} from '../navigation.js';
import {qingyiBayBlocked} from '../qingyi-lanes.js';
import {humpField,speedHumps} from '../speed-humps.js';
import {parkingHeights} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,r=roads[573],{cars}=D.qiSecond;
const estate=W.pts(data.estate[0]),{roadH}=roadIndex(roads);
const point=(u,v)=>{
  const [x,z,dx,dz]=W.at(r,u);
  return [x-dz*v,z+dx*v];
};

test('the fitted shoulders stop inside the residential block between the two circles',()=>{
  for(const [left,right,start,end,min] of [[-334,-288,-65,4,400],[-329,-300,-204,-65,300]])
  for(const x of [left,right])for(const z of [start,end]){
    assert.ok(W.inside(estate,x,z));
    for(const [j,a] of estate.entries())assert.ok(seg(x,z,a,estate[(j+1)%estate.length])[0]>min);
  }
  assert.deepEqual(r.p,W.pts(data.roads[573][5]));
  assert.equal(secondPlan(D),D);
  const source={...D,qiSecond:false,items:data.items,bays:data.bays};
  const wrong={...source,roads:data.roads.with(573,data.roads[574])};
  assert.equal(secondPlan(wrong),wrong);
  const planned=secondPlan(source);
  assert.equal(planned.bays.length,data.bays.length-21);
  assert.equal(planned.items.length,data.items.length+28);
  for(const [i,t] of planned.items.entries())if(t!==data.items[i]){
    for(const [x,z] of [t,data.items[i]].filter(Boolean))
      assert.ok(z>=-650?x>=-3340&&x<=-2880&&z<=40:x>=-3290&&x<=-3000&&z>=-2040);
  }
});

test('both bands cross the running surface and the two extended shoulders clear of vehicles',()=>{
  const [table]=speedHumps(roads,roadH,[]).filter(t=>t.r===r);
  const lift=humpField([table]);
  assert.equal(secondTable(r,[[table.x,table.z,2.75]]),undefined);
  assert.equal(table.count,10);
  assert.ok(Math.abs(table.z+7.9)<.001);
  const cut=W.kerbCuts(D.bays);
  for(let i=-16;i<=16;i++){
    const v=i*(table.half-.0001)/16;
    for(const h of [-.94,0,.94])assert.equal(secondLift(...table.point(h,v)),.13);
    assert.ok(Math.abs(lift(...table.point(0,v))-.05)<1e-6);
    assert.ok(cut(...point(table.d,2.83*(v<0?-1:1)),r,-.05));
  }
  for(const side of [-1,1]){
    assert.equal(lift(...table.point(0,3.23*side)),0);
    for(let v=4;v<10;v+=.5)assert.equal(secondLift(...point(28.6,v*side)),.117);
  }
  assert.equal(secondLift(...point(23.2,-8)),.126);
  assert.equal(secondLift(...point(59,9)),.126);
});

test('the northern yellow pair stays within both triangles of the extended lane',()=>{
  const tables=speedHumps(roads,roadH,[]).filter(t=>t.r===r);
  assert.deepEqual(tables.map(t=>t.d),[13.5,115.5]);
  const table=tables[1],lift=humpField(tables);
  assert.ok(Math.abs(table.z+109.9)<.001);
  assert.equal(secondTable(r,[[table.x,table.z,2.75]],115.5),undefined);
  for(const s of [-1,1]){
    for(const u of [-.94,0,.94])assert.equal(secondLift(...table.point(u,s*3.2)),.13);
    assert.equal(lift(...table.point(0,s*3.1999)),.05);
    assert.equal(lift(...table.point(0,s*3.21)),0);
    for(const d of [102.64,177.52])for(let v=4;v<10;v+=.5)
      assert.equal(secondLift(...point(d,s*v)),.117);
  }
});

test('west, east and paired parking clear all three private passages, trees and apartment footprints',()=>{
  assert.equal(cars.length,49);
  assert.equal(cars.filter(t=>t[3]===0).length,10);
  const trees=D.items.filter(([x,z,k])=>k<4&&x>=-3300&&x<=-2990&&z>=-2040&&z<=0);
  const houses=data.buildings.map(t=>W.pts(t[4])).filter(p=>p.some(([x,z])=>x>-341&&x< -293&&z>=-215&&z<0));
  for(const [X,Z,k] of trees)if(Z< -635&&Z> -2020&&X< -3030&&X> -3250){
    const x=X/10,z=Z/10;
    assert.equal(secondLift(x,z),0);
    for(const wall of houses){
      assert.ok(!W.inside(wall,x,z));
      for(let i=0;i<wall.length;i++)assert.ok(seg(x,z,wall[i],wall[(i+1)%wall.length])[0]>(k===2 ? .408 : 1.14));
    }
  }
  for(const [X,Z,,A] of cars){
    const x=X/10,z=Z/10,a=A/100;
    assert.ok(!qingyiBayBlocked(x,z,a)&&!blocksTravelLane(x,z,roadH,a));
    for(const u of [-1.2,0,1.2])for(let j=-5;j<=5;j++){
      const p=x+u*Math.cos(a)+.52*j*Math.sin(a),q=z-u*Math.sin(a)+.52*j*Math.cos(a);
      assert.equal(secondLift(p,q),.143);
      const west=p< -314,short=west&&(z<=-62&&z>=-91||z< -175);
      assert.ok(seg(p,q,...r.p)[0]>(short?(z< -175?3.4:2.9):3.82));
      for(const wall of houses)assert.ok(!W.inside(wall,p,q));
      for(const [i,k] of trees)assert.ok(Math.hypot(i/10-p,k/10-q)>.56);
    }
  }
});

for(const compact of [false,true])test('the pavement supports all 196 tyres in '+(compact?'compact':'full'),()=>{
  const X=[],Z=[],scene=new T.Scene();
  for(const [x,z,,s] of cars)for(const u of [-.93,.93])for(const v of [-1.65,1.65]){
    X.push(.1*x+u*Math.cos(s/100)+v*Math.sin(s/100));
    Z.push(.1*z-u*Math.sin(s/100)+v*Math.cos(s/100));
  }
  for(const k of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[k]=new T.MeshBasicMaterial();
  W.makeRoads([],compact);W.flush(scene);
  const Y=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,y] of Y.entries())assert.ok(Math.abs(y-W.ground(X[i],Z[i])-.143)<.016);
});
