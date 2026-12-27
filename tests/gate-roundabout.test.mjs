import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import {gateCircle,circlePlants,gateRoundabout} from '../gate-roundabout.js';
import {lensPosition} from '../street-lighting.js';
import {makeLife} from '../life.js';
import {roadFollower} from '../follower.js';

W.setData(data);
W.prepRoads();
const walls=[],plants=[],batches={},boxes=[],cylinders=[],signs=[];
gateRoundabout({...W,walls,buf:k=>batches[k]??=new W.Buf(),cyl:(...a)=>cylinders.push(a),
  sign:(...a)=>signs.push(a),box:(...a)=>boxes.push(a)},plants);
const radius=(x,z)=>Math.hypot(x+143,z+607);

test('the outer kerb of the palm island keeps the full turning apron open',()=>{
  assert.equal(gateCircle(-143,-607),.297);
  assert.equal(gateCircle(-143,-556),0);
  const road=W.roads[120];
  for(let i=0;i<360;i++){
    const a=i*Math.PI/180;
    for(const r of [17.5,22,27.5]){
      const x=-143+Math.cos(a)*r,z=-607+Math.sin(a)*r;
      assert.equal(gateCircle(x,z),W.roadY(road.c));
    }
  }
  assert.equal(walls.length,60);
  for(const [j,[x,z,a,b]] of walls.entries()){
    assert.ok(Math.abs(radius(x,z)-16.74)<.001);
    const [u,v]=walls[(j+1)%walls.length];
    assert.ok(Math.hypot(a-u,b-v)<.001);
  }
  for(const [,x,,z] of [...boxes,...cylinders,...signs])assert.ok(radius(x,z)<16);
  for(const [x,z] of plants)assert.ok(radius(x,z)<15);
  assert.equal(plants.length,241);
  const bollards=cylinders.filter(q=>q[4]===.076);
  for(const [,x,,z] of bollards)for(const [,u,,v] of boxes)assert.ok(Math.hypot(u-x,v-z)>1.1);
});

test('the four palms and two outer street lights replace the old inner pavement vegetation',()=>{
  const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
  const before=items.map(t=>({...t}));
  circlePlants(items);
  const changed=items.filter((t,i)=>t.x!==before[i].x);
  assert.equal(items.length,before.length);
  assert.equal(changed.filter(t=>t.k===1).length,4);
  assert.equal(changed.filter(t=>t.k===3).length,2);
  for(const [i,t] of items.entries()){
    const r=radius(t.x,t.z);
    assert.ok(r<16.74||r>31);
    if(!changed.includes(t))continue;
    assert.ok(radius(before[i].x,before[i].z)<28);
    assert.ok(!data.buildings.some(b=>W.inside(W.pts(b[4]),t.x,t.z)));
    assert.ok(W.roadGap(t.x,t.z)>.45);
    if(t.k===3){
      const {x,z}=lensPosition(t);
      assert.ok(W.roadGap(x,z)<0);
    }
    if(t.k<=1)assert.ok(!items.some(q=>q!==t&&q.k!==2&&Math.hypot(t.x-q.x,t.z-q.z)<1.4));
  }
});

test('the bilingual wayfinding sign carries all four photographed departments',()=>{
  const words=[];
  signs[0].at(-1).draw({fillText:t=>words.push(t),fillRect(){},beginPath(){},arc(){},fill(){},
    moveTo(){},lineTo(){},stroke(){}},180,450);
  assert.deepEqual(words,['祈福医院','急诊科','EMERGENCY','胸痛中心','CHEST PAIN CENTER',
    '卒中中心','STROKE CENTER','发热门诊','FEVER CLINIC']);
  let triangles=0;
  for(const b of Object.values(batches)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(n=>n<b.nv));
    triangles+=b.ni/3;
  }
  assert.ok(triangles<8000);
});

test('pedestrians use the outer pavement when they join the circle from either direction',()=>{
  for(const compact of [false,true]){
    const life=makeLife({W,veh:[],compact,touch:compact,S:new T.Scene(),advance:roadFollower(W.roads),
      blocked:()=>false,surf:()=>0,dodge:(x,z)=>[x,z],
      scoot:{scoot:[new T.BufferGeometry()],scootM:new T.MeshBasicMaterial()}});
    const walkers=life.people.slice(0,4);
    life.people.splice(4);
    walkers.forEach((p,i)=>Object.assign(p,{r:W.roads[120],d:30+i*44,dir:i%2?1:-1,side:-1,sp:1,x:null,out:0}));
    for(let i=0;i<100;i++){
      life.update(.05,-143,-607,true,26,null);
      for(const p of walkers)if(p.r?.i===120){
        assert.equal(p.side,1);
        assert.ok(radius(p.x,p.z)>34);
      }
    }
  }
});
