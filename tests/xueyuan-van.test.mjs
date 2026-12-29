import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {academyFront} from '../academy-front.js';
import {gardenCar} from '../garden-cars.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const pavers=new W.Buf(),other=new W.Buf(),pail=[],noop=()=>{};
const cars=academyFront({...W,V:(...p)=>new T.Vector3(...p),at:noop,solid:noop,fence:noop,
  put:noop,sign:noop,box:noop,ball:noop,beam:noop,buf:m=>m==='westPaver'?pavers:other,
  cyl:(m,x,y,z,r,h)=>{if(x>246.58&&x<247&&z> -58&&z< -57)pail.push({x,y,z,r,h})}});
const car=cars.find(t=>t.vehicle==='xueyuanVan');
const van=gardenCar(car.vehicle),mats={westPaver:new T.MeshBasicMaterial()},scene=new T.Scene();
scene.add(new T.Mesh(pavers.geo(),mats.westPaver));
const floor=(x,z)=>parkingHeights([x],[z],scene,mats,W.ground)[0];
const pose=new T.Matrix4().makeRotationY(car.s).setPosition(car.x,0,car.z);
const m=new Float32Array(pose.elements);
poseParkedCars({a:[car],m},[],scene,mats,W.ground);
pose.fromArray(m);

test('the silver van faces the sports fields beside the white hatchback with all four tyres supported',()=>{
  assert.equal(car.s,Math.PI/2);
  const next=cars.find(c=>c.z>car.z&&c.z-car.z<3);
  assert.equal(next.parkModel,2);
  assert.ok(next.c.every(c=>c>.9));
  const tread=van.children.find(t=>t.material.name==='rubber').geometry.attributes.position;
  const contacts=new Set();
  for(let i=0;i<tread.count;i++){
    if(tread.getY(i)>.0001)continue;
    const point=new T.Vector3().fromBufferAttribute(tread,i);
    const y=point.z>0?car.axles.front:car.axles.rear;
    assert.ok(Math.abs(point.z-y)<1e-5);
    contacts.add(Math.sign(point.x)+','+y);
    point.applyMatrix4(pose);
    assert.ok(Math.abs(floor(point.x,point.z)-point.y)<.008);
  }
  assert.equal(contacts.size,4);
});

test('only the raised tailgate overhangs the pavement and the pail stays inside the grass bay',()=>{
  const finishes=new Set();
  let count=0;
  for(const {geometry:g,material} of van.children){
    const p=g.attributes.position;
    count+=p.count;
    assert.ok(!finishes.has(material.name)&&p.array.every(Number.isFinite));
    finishes.add(material.name);
    for(let i=0;i<p.count;i++){
      const v=new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(pose);
      assert.ok(v.x>245.67&&v.x<251.64&&Math.abs(v.z-car.z)<1.1);
      if(v.x<246.575)assert.ok(v.y-W.ground(v.x,v.z)-.143>1.81);
    }
  }
  assert.ok(count<24000&&finishes.has('glass'));
  assert.ok(pail.length>=5);
  for(const {x,y,z,r} of pail)assert.ok(x-r>246.575&&x+r<car.x-2.11);
  assert.ok(Math.abs(pail[0].y-floor(pail[0].x,pail[0].z))<.003);
});
