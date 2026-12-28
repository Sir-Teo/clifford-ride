import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {seg,roadIndex,blocksTravelLane} from '../navigation.js';
import {parkingHeights} from '../parking-pose.js';
import {qingyiBayBlocked} from '../qingyi-lanes.js';
import {qiTenthPlan,qiTenthLift,qiTenthCut,qiTenthPalms} from '../qingyi-tenth.js';

W.setData(data);W.prepRoads();
const {D,roads}=W,{roadH}=roadIndex(roads),estate=W.pts(data.estate[0]);
const cars=D.qiTenth.cars;
const point=([X,Z,,A],u,v)=>{
  const c=Math.cos(.01*A),s=Math.sin(.01*A);
  return [X/10+c*u+s*v,Z/10+c*v-s*u];
};
const district=W.pts(data.zones[6][3]);
const inCourt=(x,z)=>x>=-328&&x<=-303&&z>=-577.8&&z<=-545;
test('only the inside shoulder of 青怡路 opposite 十街 changes',()=>{
  for(const x of [-328,-303])for(const z of [-577.8,-545]){
    assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z));
    for(const [i,a] of estate.entries())assert.ok(seg(x,z,a,estate[(i+1)%estate.length])[0]>179);
  }
  assert.deepEqual(D.roads[92],data.roads[92]);
  assert.equal(qiTenthPlan(D),D);
  const source={...D,qiTenth:null,items:data.items,bays:data.bays};
  for(const mismatch of [{...source,roads:[]},{...source,bays:[]},{...source,items:[]}]){
    assert.equal(qiTenthPlan(mismatch),mismatch);
  }
  const fitted=qiTenthPlan(source);
  assert.equal(fitted.items.length,data.items.length+4);
  assert.equal(fitted.bays.length,data.bays.length-3);
  for(const key of ['items','bays']){
    const rest=arr=>arr.filter(([x,z])=>!inCourt(x/10,z/10));
    assert.deepEqual(rest(fitted[key]),rest(data[key]));
  }
  assert.equal(cars.length,7);
  for(const z of [-581,-579.4,-577.2,-546.1,-541]){
    assert.equal(qiTenthCut(z),false);
    for(const x of [-322,-316,-312])assert.equal(qiTenthLift(x,z),0);
  }
  for(const x of [-325,-306])assert.equal(qiTenthLift(x,-552.3),.117);
});
test('seven cars face across the western pads and leave the private passage clear',()=>{
  const trees=qiTenthPalms().map(({x,z})=>[x*10,z*10]);
  assert.equal(trees.length,8);
  const houses=data.buildings.map(t=>W.pts(t[4])).filter(p=>p.some(([x,z])=>x>-363&&x< -270&&z>=-596&&z< -515));
  for(const [X,Z] of trees){
    const x=X/10,z=Z/10;
    assert.ok(inCourt(x,z));
    assert.equal(qiTenthLift(x,z),0);
    for(const wall of houses){
      assert.ok(!W.inside(wall,x,z));
      for(let i=0;i<wall.length;i++)assert.ok(seg(x,z,wall[i],wall[(i+1)%wall.length])[0]>.47);
    }
  }
  for(const car of cars){
    const [X,Z,,A]=car;
    assert.ok(X< -3210&&Z< -5550&&D.qiBays.paint.has(car));
    assert.ok(D.items.includes(car));
    assert.ok(!qingyiBayBlocked(X/10,Z/10,A/100)&&!blocksTravelLane(X/10,Z/10,roadH,A/100));
    for(const u of [-1.2,0,1.2])for(let j=-5;j<=5;j++){
      const [x,z]=point(car,u,j*.52);
      assert.equal(qiTenthLift(x,z),.143);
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
for(const compact of [false,true])test('all 28 outer tyre patches sit on the western pads '+(compact?'in compact':'in full'),()=>{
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
