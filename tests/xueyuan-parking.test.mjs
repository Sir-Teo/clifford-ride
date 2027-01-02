import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {parallelRows} from '../college-verges.js';
import {gardenCar,plateUV} from '../garden-cars.js';
import {poseParkedCars} from '../parking-pose.js';
import {westVerge} from '../xueyuan-verge.js';

W.setData(data);
W.prepRoads();
const road=W.roads[192],row=parallelRows(road);
const cars=row.filter(c=>c.vehicle);
test('the two detailed vehicles share the southbound kerb and retain the white and red group',()=>{
  assert.deepEqual(cars.map(c=>[c.z,c.vehicle]),[[-377.2,'darkPickup'],[-347.8,'lemonHatch']]);
  assert.equal(row.length,38);
  const group=row.filter(c=>c.z>cars[0].z&&c.z<cars[1].z);
  assert.equal(group.length,3);
  assert.ok(group[0].c[2]>.8&&group[1].c[0]>.3&&group[1].c[1]<.04);
});
for(const car of cars)test(car.vehicle+' clears the moving lane and all four wheels fit the road grade',()=>{
  const body=gardenCar(car.vehicle),pose=new T.Matrix4().makeRotationY(car.s).setPosition(car.x,0,car.z);
  const m=new Float32Array(pose.elements);
  poseParkedCars({a:[car],m},[],new T.Scene(),{},W.ground);
  pose.fromArray(m);
  const contacts=new Set(),finishes=new Set();
  let vertices=0;
  for(const {geometry,material} of body.children){
    assert.ok(!finishes.has(material.name));
    finishes.add(material.name);
    const p=geometry.attributes.position;
    vertices+=p.count;
    assert.ok(p.array.every(Number.isFinite)&&geometry.attributes.normal.array.every(Number.isFinite));
    for(let i=0;i<p.count;i++){
      const v=new T.Vector3().fromBufferAttribute(p,i),tyre=v.y<.0001;
      if(tyre){
        assert.equal(material.name,'rubber');
        assert.ok(Math.abs(v.z-(v.z>0?car.axles.front:car.axles.rear))<1e-5);
        contacts.add(Math.sign(v.x)+','+Math.sign(v.z));
      }
      v.applyMatrix4(pose);
      if(tyre)assert.ok(Math.abs(v.y-W.ground(v.x,v.z))<.009);
      const dist=W.at(road,v.z+590.3)[0]-v.x;
      assert.ok(dist>5.3&&dist<7.62&&Math.abs(v.z-car.z)<2.65,[dist,v.z-car.z].join());
    }
    if(material.name==='plate'){
      const uv=plateUV(p.array,false,car.vehicle==='lemonHatch');
      for(const side of [1,-1]){
        const heights=[];
        for(let i=0;i<p.count;i++)if(side*p.getZ(i)>0)heights.push(uv.getY(i));
        assert.ok(Math.max(...heights)-Math.min(...heights)>.059);
        assert.ok(heights.every(v=>Math.floor(16*v)===(car.vehicle==='lemonHatch'?7:3)));
      }
    }
  }
  assert.ok(vertices<18000&&finishes.size<=13);
  for(const key of ['red','lamp','plate','paint','glass','alloy'])assert.ok(finishes.has(key));
});

for(const compact of [true,false])test('the bushes and wire stop before 十六街 and clear the kerb in '+(compact?'compact':'full'),()=>{
  const walls=[],noop=()=>{},buf=()=>({nv:0,P:[],quad:noop,v(){return this.nv++},tri:noop});
  westVerge({...W,compact,V:(...v)=>new T.Vector3(...v),at:noop,solid:(...v)=>walls.push(v),
    put:noop,box:noop,cyl:noop,ball:noop,beam:noop,fence:noop,sign:noop,mats:{},buf});
  const long=walls.filter(([,,w,d])=>w===1.35&&d>10);
  assert.ok(long.length>15);
  for(const [x,z,w,d] of long){
    // 十六街 is the only gap between the gate and 绿怡南路.
    assert.ok(z+d/2<-404||z-d/2>-388,[z,d].join());
    const [X]=W.at(road,z+590.3);
    assert.ok(X-x-w/2>8.5&&X-x+w/2<10.2);
  }
});
