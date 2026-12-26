import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {setData,ground} from '../world.js';
import {gardenLook} from '../garden-lane.js';
import {ridgeRows,ridgeStep} from '../data/ridges.js';
import {distantRidges} from '../ridges.js';
import data from '../data/world.json' with {type:'json'};

setData(data);
const sky={sd:{value:new T.Vector3()},rain:{value:0},star:{value:0}};
const scene=new T.Scene();
scene.fog=new T.FogExp2(0xb4cad6,.0005);
const hills=distantRidges(scene,sky);
const {index,attributes:{position:p,normal:n}}=hills.geometry;

test('one relief mesh shares the sky state without a second shadow pass',()=>{
  assert.equal(scene.children.length,1);
  assert.equal(hills.castShadow,false);
  assert.equal(hills.receiveShadow,false);
  assert.equal(hills.material.uniforms.haze.value,scene.fog.color);
  for(const [id,key] of [['lightDir','sd'],['rain','rain'],['night','star']])
    assert.equal(hills.material.uniforms[id],sky[key]);
  assert.ok(index.array instanceof Uint16Array);
  assert.ok(index.count/3<32000);
});

test('the outer grid keeps every source height outside the street DEM and shares seams',()=>{
  const [left,right,north,south]=data.box;
  const heights=new Map();
  for(const [row,start,...values] of ridgeRows){
    for(const [i,y] of values.entries()){
      const x=(i+start)*ridgeStep,z=row*ridgeStep,k=x+','+z;
      assert.ok(y>20&&Math.hypot(x,z)<=10500);
      assert.ok(x<left||x>right||z<north||z>south);
      assert.ok(!heights.has(k));
      heights.set(k,y);
    }
  }
  assert.equal(heights.size,12574);
  const seen=new Set();
  for(let i=0;i<p.count;i++){
    const k=p.getX(i)+','+p.getZ(i);
    assert.ok(!seen.has(k));
    seen.add(k);
    assert.ok(n.getY(i)>0);
    assert.equal(p.getY(i),heights.get(k)??9);
    heights.delete(k);
  }
  assert.equal(heights.size,0);
  // Every triangle covers one half-cell in projection, facing upwards.
  for(let i=0;i<index.count;i+=3){
    const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
    const area=(p.getZ(b)-p.getZ(a))*(p.getX(c)-p.getX(a))-
      (p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a));
    assert.equal(area,ridgeStep*ridgeStep);
  }
});

test('the 175 m summit lies in the opening behind the school, west of the road',()=>{
  const v=gardenLook('#schoolside');
  const camera=new T.PerspectiveCamera(v.fov,4/3,1,9000);
  const reach=v.d*Math.cos(v.p),height=ground(v.x,v.z)+v.focus;
  camera.position.set(v.x+reach*Math.sin(v.yaw),height+v.d*Math.sin(v.p),v.z+reach*Math.cos(v.yaw));
  camera.lookAt(v.x,height,v.z);
  camera.updateMatrixWorld();
  const peak=new T.Vector3();
  let found=false;
  for(let i=0;i<p.count;i++){
    if(p.getX(i)!==-1845||p.getZ(i)!==5895)continue;
    peak.fromBufferAttribute(p,i);
    assert.equal(peak.y,175);
    assert.ok(Math.abs(peak.distanceTo(camera.position)-6825)<10);
    peak.project(camera);
    assert.ok(peak.z<1);
    // Screen position in the supplied 1280 by 960 view.
    assert.ok(Math.abs((peak.x+1)*640-914)<3);
    assert.ok(Math.abs((1-peak.y)*480-454)<3);
    found=true;
  }
  assert.ok(found);
});
