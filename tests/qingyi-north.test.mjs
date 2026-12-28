import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {eastArmLift,sixthBends} from '../qingyi-east.js';
import {qiNorthPlan,qiNorthLift,qiNorthTables} from '../qingyi-north.js';
import {roadIndex,seg,blocksTravelLane} from '../navigation.js';
import {qingyiBayBlocked} from '../qingyi-lanes.js';
import {humpField,speedHumps} from '../speed-humps.js';
import {parkingHeights} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,r=roads[77],{cars}=D.qiNorth;
const estate=W.pts(data.estate[0]),{roadH}=roadIndex(roads);
const point=(u,v)=>{
  const [x,z,dx,dz]=W.at(r,u);
  return [x-dz*v,z+dx*v];
};

test('the northern apron retains the road and its internal residential links',()=>{
  for(const x of [-344,-251])for(const z of [-345,-224]){
    assert.ok(W.inside(estate,x,z));
    for(const [j,a] of estate.entries())assert.ok(seg(x,z,a,estate[(j+1)%estate.length])[0]>193);
  }
  for(const x of [-349,-279])for(const z of [-505,-295]){
    assert.ok(W.inside(estate,x,z));
    for(const [j,a] of estate.entries())assert.ok(seg(x,z,a,estate[(j+1)%estate.length])[0]>150);
  }
  assert.deepEqual(roads[77].p,W.pts(data.roads[77][5]));
  assert.deepEqual(roads[78].p,W.pts(data.roads[78][5]).toSpliced(1,0,...sixthBends));
  assert.equal(qiNorthPlan(D),D);
  const source={...D,qiNorth:null,items:data.items,bays:data.bays};
  const wrong={...source,roads:data.roads.with(77,data.roads[78])};
  assert.equal(qiNorthPlan(wrong),wrong);
  const plan=qiNorthPlan(source);
  assert.equal(plan.bays.length,data.bays.length-31);
  assert.equal(plan.items.length,data.items.length+39);
  for(const [i,t] of plan.items.entries())if(t!==data.items[i])
    for(const [x,z] of [t,data.items[i]].filter(Boolean))
      assert.ok(x>=-3260&&x<=-3030&&z<=-2850&&z>=-4950);
});

test('north and east approach markings match the road with 60 cm to spare',()=>{
  const tables=speedHumps(roads,roadH,[]).filter(t=>t.r===r||t.r===roads[78]);
  const lift=humpField(tables),cut=W.kerbCuts(D.bays);
  assert.deepEqual(tables.map(t=>[t.r.i,t.d,t.count]),[[77,13.5,10],[77,109.5,10],[77,211.5,10],[78,16.5,16]]);
  for(const t of tables){
    assert.ok(!qiNorthTables(roads,[[t.x,t.z,2.75]]).some(s=>s.r===t.r&&s.d===t.d));
    for(const s of [-1,1]){
      const v=s*t.half;
      assert.equal(lift(...t.point(0,v*.999)),.05);
      assert.equal(lift(...t.point(0,v*1.001)),0);
      if(t.r===r){
        for(const h of [-.94,0,.94])assert.equal(qiNorthLift(...t.point(h,v)),.13);
        assert.ok(cut(...point(t.d,2.83*s),r,-.05));
      }else{
        for(const h of [-.94,0,.94])assert.equal(eastArmLift(...t.point(h,v)),.13);
        const z=t.point(0,v)[1];
        assert.ok(z>=-254.8+.6&&z<=-243.78-.6);
      }
    }
  }
  for(const d of [48.51,123.95,199.4])for(const s of [-1,1])for(let v=4;v<10;v+=.5)
    assert.equal(qiNorthLift(...point(d,v*s)),.117);
});

test('west and east parking clears the passages, planting and apartment corners',()=>{
  assert.equal(cars.length,70);
  assert.equal(cars.filter(t=>t[3]===0).length,10);
  const trees=D.items.filter(([x,z,k])=>k<4&&x>=-3260&&x<=-3030&&z>=-4950&&z<=-2830);
  const houses=data.buildings.map(t=>W.pts(t[4])).filter(p=>p.some(([x,z])=>x>-380&&x< -255&&z>=-520&&z< -270));
  for(const [X,Z,k] of trees){
    const x=X/10,z=Z/10;
    assert.equal(qiNorthLift(x,z),0);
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
      assert.equal(qiNorthLift(p,q),.143);
      assert.ok(seg(p,q,...r.p)[0]>3.82);
      for(const wall of houses)assert.ok(!W.inside(wall,p,q));
      for(const [i,k] of trees)assert.ok(Math.hypot(i/10-p,k/10-q)>.56);
    }
  }
});

for(const compact of [false,true])test('the pavement supports all 280 tyres in '+(compact?'compact':'full'),()=>{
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
