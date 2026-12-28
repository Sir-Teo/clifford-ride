import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {seg,roadIndex,blocksTravelLane} from '../navigation.js';
import {parkingHeights} from '../parking-pose.js';
import {qiCirclePlan,qiCircleBay} from '../qingyi-ring.js';

W.setData(data);W.prepRoads();
const {D,roads}=W,r=roads[574],{roadH}=roadIndex(roads),estate=W.pts(data.estate[0]);
const cars=D.qiCircle.cars,centre=[-313.55,22.35];
const distance=(x,z)=>Math.hypot(x-centre[0],z-centre[1]);
const point=([X,Z,,A],u,v)=>{
  const c=Math.cos(.01*A),s=Math.sin(.01*A);
  return [X/10+c*u+s*v,Z/10+c*v-s*u];
};

test('the southern 青怡 circle keeps the existing road and only replaces the old nine angled bays',()=>{
  for(const x of [-340,-293])for(const z of [-1,39]){
    assert.ok(W.inside(estate,x,z));
    for(const [j,a] of estate.entries())assert.ok(seg(x,z,a,estate[(j+1)%estate.length])[0]>400);
  }
  assert.deepEqual(r.p,W.pts(data.roads[574][5]));
  assert.equal(qiCirclePlan(D),D);
  const source={...D,bays:data.bays,items:data.items,qiCircle:false};
  const wrong={...source,roads:source.roads.with(574,source.roads[573])};
  assert.equal(qiCirclePlan(wrong),wrong);
  const plan=qiCirclePlan(source);
  assert.equal(plan.bays.length,source.bays.length-9);
  assert.equal(plan.items.length,source.items.length+7);
  for(const [j,t] of plan.items.entries())if(t!==source.items[j]){
    for(const [x,z] of [t,source.items[j]].filter(Boolean))
      assert.ok(x>=-3400&&x< -2930&&z>=-10&&z<390,[x,z].join());
  }
  assert.equal(cars.length,16);
  const cut=W.kerbCuts(D.bays);
  for(let i=0;i<=180;i++){
    const a=Math.PI*i/90;
    assert.ok(cut(-313.55+13.9*Math.sin(a),22.35+13.9*Math.cos(a),r,-.05));
  }
  for(let i=-150;i< -96;i+=2){
    const a=Math.PI*i/180;
    assert.ok(cut(-313.55+19.52*Math.sin(a),22.35+19.52*Math.cos(a),r,-.05));
  }
  assert.equal(cars.filter(([x,z])=>distance(x/10,z/10)<14).length,9);
});

test('the parked cars clear both directions on 574 and both the 573 and 479 openings',()=>{
  const trees=D.items.filter(([x,z,k])=>k<=3&&distance(x/10,z/10)<30);
  const houses=data.buildings.map(t=>W.pts(t[4])).filter(p=>p.some(q=>distance(...q)<35));
  for(const car of cars){
    const [X,Z,,a]=car;
    assert.ok(!blocksTravelLane(X/10,Z/10,roadH,a/100));
    assert.ok(Math.abs(Math.sin(a/100-Math.atan2(X/10+313.55,Z/10-22.35)))<.015);
    for(const u of [-1.2,0,1.2])for(let j=-4;j<=4;j++){
      const [x,z]=point(car,u,j*.65);
      assert.ok(qiCircleBay(x,z));
      for(const q of [r,roads[573],roads[479]])
        for(let i=1;i<q.p.length;i++)assert.ok(seg(x,z,q.p[i-1],q.p[i])[0]>q.w/2+.22);
      for(const p of houses)assert.ok(!W.inside(p,x,z));
      for(const [a,b] of trees)assert.ok(Math.hypot(a/10-x,b/10-z)>.61);
      for(const other of cars)if(other!==car){
        const [a,b,,d]=other,c=Math.cos(d/100),s=Math.sin(d/100),dx=x-a/10,dz=z-b/10;
        assert.ok(Math.abs(c*dx-s*dz)>1.3||Math.abs(s*dx+c*dz)>2.7);
      }
    }
  }
});

for(const compact of [false,true])test('all 64 tyre patches sit on the radial shoulders '+(compact?'in compact':'in full'),()=>{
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
