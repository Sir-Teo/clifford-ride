import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {rainField} from '../rain-field.js';

function fixture(mobile=false){
  const scene=new T.Scene(),cam=new T.PerspectiveCamera();
  cam.position.set(-1345.125,31.625,1843.25);
  const rain=rainField(scene,mobile),[mesh]=scene.children;
  const tick=(dt,level=1,night=0)=>rain.update(dt,cam,30,level,night);
  const {phase,wind,offset}=mesh.material.uniforms;
  const state=()=>[phase.value,...wind.value.toArray(),...offset.value.toArray()];
  return {mesh,tick,state};
}

test('one seeded batch with a smaller mobile budget and no per-frame uploads',()=>{
  const desktop=fixture(),mobile=fixture(true);
  const g=desktop.mesh.geometry,small=mobile.mesh.geometry;
  assert(g.isInstancedBufferGeometry);
  assert.equal(g.index.count,6);
  assert(g.instanceCount>small.instanceCount);
  assert.deepEqual(g.attributes.drop.array.slice(0,small.instanceCount*4),small.attributes.drop.array);
  const {material:m}=desktop.mesh;
  assert(m.transparent&&m.depthTest&&!m.depthWrite);
  assert(!desktop.mesh.visible);
  const before=g.attributes.drop.version;
  desktop.tick(.05,.4,.6);
  assert(desktop.mesh.visible);
  assert.equal(m.uniforms.amount.value,.4);
  assert.equal(m.uniforms.altitude.value,1.625);
  assert.equal(m.uniforms.night.value,.6);
  assert.equal(g.attributes.drop.version,before);
});

test('elapsed time is independent of step size and freezes when disabled or paused',()=>{
  const a=fixture(),b=fixture();
  a.tick(0);
  const initial=a.state();
  for(let i=0;i<90;i++)a.tick(1/60);
  for(let i=0;i<30;i++)b.tick(1/20);
  const running=a.state();
  b.state().forEach((v,i)=>assert(Math.abs(v-running[i])<1e-10));
  a.tick(0);
  assert.deepEqual(a.state(),running);
  a.tick(100,0);
  assert(!a.mesh.visible);
  a.tick(0);
  assert.deepEqual(a.state(),running);
  b.tick(126.5);
  b.state().forEach((v,i)=>assert(Math.abs(v-initial[i])<1e-10));
});
