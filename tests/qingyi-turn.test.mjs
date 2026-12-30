import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {seg,roadIndex,blocksTravelLane} from '../navigation.js';
import {parkingHeights} from '../parking-pose.js';
import {qingyiBayBlocked} from '../qingyi-lanes.js';
import {qiTurnPlan,qiTurnLift,qiTurnCut} from '../qingyi-turn.js';

W.setData(data);W.prepRoads();
const {D,roads}=W,{roadH}=roadIndex(roads),estate=W.pts(data.estate[0]);
const cars=D.qiTurn.cars;
const point=([X,Z,,A],u,v)=>{
  const c=Math.cos(.01*A),s=Math.sin(.01*A);
  return [X/10+c*u+s*v,Z/10+c*v-s*u];
};
test('the northern planted circle stays behind the checkpoint and clear of the adjoining lane',()=>{
  for(const x of [-358,-275])for(const z of [-550,-365]){
    assert.ok(W.inside(estate,x,z));
    for(const [i,a] of estate.entries())assert.ok(seg(x,z,a,estate[(i+1)%estate.length])[0]>150);
  }
  for(const i of [77,90,92])assert.deepEqual(D.roads[i],data.roads[i]);
  assert.equal(roads[90].p.length,22);
  assert.equal(qiTurnPlan(D),D);
  const source={...D,qiTurn:null,items:data.items,bays:data.bays};
  const mismatch={...source,roads:[]};
  assert.equal(qiTurnPlan(mismatch),mismatch);
  assert.equal(cars.length,16);
  const result=qiTurnPlan(source);
  assert.ok(result.qiTurn);
  assert.equal(result.items.length,data.items.length);
  assert.equal(result.bays.length,data.bays.length-14);
  for(const [i,row] of result.items.entries())if(row!==data.items[i]){
    for(const [x,z] of [row,data.items[i]]){
      assert.ok(x>=-3450&&x<=-2860&&z>=-5500&&z<=-4940);
      assert.ok(Math.abs(Math.hypot(x*.1+315.55,z*.1+521.8)-25)<5);
    }
  }
  for(let j=0;j<22;j++){
    const a=Math.PI*j/11;
    assert.ok(qiTurnCut(-315.55+Math.cos(a)*16.4,-521.8+Math.sin(a)*16.4));
  }
  assert.equal(qiTurnCut(-293.55,-521.8),false);
});
test('the apron meets the road under the lip and leaves the entire inlet open',()=>{
  let checked=false;
  W.streetDrains(roads[90],()=>true,(_,point,d,side)=>{
    if(d!==67.5||side!==1)return;
    checked=true;
    for(const u of [-.425,0,.425]){
      const [x,,z]=point(u,0);
      assert.equal(qiTurnLift(x,z),.143);
      for(const v of [.04,.59]){
        const [a,,b]=point(u,v);
        assert.equal(qiTurnLift(a,b),0);
      }
    }
  });
  assert.ok(checked);
});
test('five radial rows clear both approaches, planting and apartment corners',()=>{
  const trees=D.items.filter(([x,z,k])=>k<4&&Math.abs(Math.hypot(x*.1+315.55,z*.1+521.8)-25)<5);
  const houses=data.buildings.map(t=>W.pts(t[4])).filter(p=>p.some(([x,z])=>x>-380&&x< -255&&z>=-561&&z< -480));
  for(const [X,Z,k] of trees){
    const x=X/10,z=Z/10;
    assert.equal(qiTurnLift(x,z),0);
    for(const wall of houses){
      assert.ok(!W.inside(wall,x,z));
      for(let i=0;i<wall.length;i++)assert.ok(seg(x,z,wall[i],wall[(i+1)%wall.length])[0]>(k===2 ? .408 : 1.14));
    }
  }
  for(const car of cars){
    const [X,Z,,A]=car;
    assert.ok(D.items.includes(car));
    assert.ok(!qingyiBayBlocked(X/10,Z/10,A/100)&&!blocksTravelLane(X/10,Z/10,roadH,A/100));
    for(const u of [-1.2,0,1.2])for(let j=-5;j<=5;j++){
      const [x,z]=point(car,u,j*.52);
      assert.equal(qiTurnLift(x,z),.143);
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
for(const compact of [false,true])test('both ranks of the northern loop share the same pavement grade '+(compact?'in compact':'in full'),()=>{
  const scene=new T.Scene(),X=[],Z=[];
  for(const car of cars)for(const u of [-.93,.93])for(const v of [-1.65,1.65]){
    const [x,z]=point(car,u,v);
    X.push(x);Z.push(z);
  }
  // Cover every inner stall, including the empty ones. The occupied
  // radii vary by 19 cm, so use the two extremes at the bumper-side tyres.
  for(let i=0;i<22;i++){
    const a=(i+.5)*Math.PI/11,c=Math.cos(a),s=Math.sin(a);
    for(const r of [9.15+2.84-1.65,9.15+3.03+1.65])for(const u of [-.93,.93]){
      const x=-315.55+c*r-s*u,z=-521.8+s*r+c*u;
      assert.equal(qiTurnLift(x,z),.143);
      X.push(x);Z.push(z);
    }
    for(let r=9.2;r<16.6;r+=.1)assert.equal(qiTurnLift(-315.55+c*r,-521.8+s*r),.143);
    for(const r of [8.94,17.2])assert.equal(qiTurnLift(-315.55+c*r,-521.8+s*r),0);
  }
  for(const k of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[k]=new T.MeshBasicMaterial();
  W.makeRoads([],compact);W.flush(scene);
  const Y=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,y] of Y.entries())assert.ok(Math.abs(y-W.ground(X[i],Z[i])-.143)<.015);
});
