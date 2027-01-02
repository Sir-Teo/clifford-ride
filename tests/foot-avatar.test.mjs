import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../lib/three.module.min.js';
import {createWalker} from '../foot-avatar.js';

const skin=w=>w.root.getObjectByProperty('isSkinnedMesh',true);
function bounds(w){
  w.root.updateMatrixWorld(true);
  const m=skin(w),box=new T.Box3(),p=new T.Vector3();
  for(let i=0;i<m.geometry.attributes.position.count;i++)
    box.expandByPoint(m.getVertexPosition(i,p).applyMatrix4(m.matrixWorld));
  return box;
}

// The game's own files from disk, pictures without pixels.
function files(t,lost=/^$/){
  const original=globalThis.Image,asked=[];
  t.after(()=>{if(original)globalThis.Image=original;else delete globalThis.Image});
  globalThis.Image=class{set src(path){asked.push(path);this.onload()}};
  t.mock.method(globalThis,'fetch',async path=>{
    asked.push(path);
    return lost.test(path)?new Response('',{status:404}):new Response(readFileSync(new URL('../'+path,import.meta.url)));
  });
  return asked;
}

test('nobody is drawn before they are dressed, and a plain figure steps in if they never are',async t=>{
  t.mock.method(console,'warn',()=>{});
  const asked=files(t,/student\.bin/);
  const w=createWalker({ground:(x,z)=>.03*x-.01*z},()=>true,false,undefined,'student',false),scene=new T.Scene();
  scene.add(w.root);
  w.update(15,7,21,0,0,1/60,1);
  assert.equal(skin(w).visible,false);
  assert.ok(asked.length>0);
  for(let i=0;i<200&&skin(w).geometry.attributes.position.count<10;i++)await new Promise(r=>setTimeout(r,10));
  for(const h of [0,Math.PI/2,-Math.PI*.75]){
    // The first frames settle the feet.
    for(let i=0;i<30;i++)w.update(15,7,21,h,0,1/60,1);
    const b=bounds(w);
    assert.ok(Math.abs(b.min.y-7)<.02&&Math.abs(b.max.y-8.69)<.05,`${b.min.y} ${b.max.y}`);
    const forward=new T.Vector3(0,0,1).applyQuaternion(w.root.quaternion);
    assert.ok(Math.abs(forward.x-Math.sin(h))+Math.abs(forward.z+Math.cos(h))<1e-6);
  }
  assert.equal(skin(w).material.opacity,1);
  w.update(0,0,0,0,.03,1/60,.3);
  assert.equal(skin(w).material.opacity,.3);
  assert.equal(skin(w).castShadow,false);
  w.dispose();w.dispose();
  assert.equal(scene.children.length,0);
});

test('the packed adult loads on first visible step and both shoes clear the floor',async t=>{
  const asked=files(t),w=createWalker(null,()=>true,false,undefined,'dad',false);
  w.update(0,0,0,0,0,.016,0);
  assert.equal(asked.length,0);
  w.update(0,0,0,0,0,.016,1);
  for(let i=0;i<200&&!w.loaded;i++)await new Promise(r=>setTimeout(r,10));
  assert.ok(skin(w).material.normalMap);
  for(const speed of [0,1.8,2.2,3.9,5.4]){
    let z=0;
    const step=()=>w.update(0,0,z-=speed/60,0,speed/60,1/60,1);
    for(let i=0;i<90;i++)step();
    // Steps lengthen with speed: about .75 m in a brisk walk and well
    // over a metre in a run. They were fixed per mode before.
    if(speed===2.2)assert.ok(w.stepLength>.68&&w.stepLength<.88,String(w.stepLength));
    if(speed===5.4)assert.ok(w.stepLength>1.2&&w.stepLength<1.7,String(w.stepLength));
    let low=1,high=-1;
    for(let i=0;i<22;i++){
      step();step();
      const b=bounds(w);
      assert.ok(b.max.y>1.52&&b.max.y<1.76&&b.min.y>-.03,`${speed}: ${b.min.y} ${b.max.y}`);
      high=Math.max(high,b.min.y);low=Math.min(low,b.min.y);
    }
    assert.ok(low<.008,`${speed}: ${low}`);
    // Both feet leave the ground only in a run.
    if(speed<2)assert.ok(high<.014,`${speed}: ${high}`);
    if(speed>3)assert.ok(high>.018,`${speed}: ${high}`);
  }
  // One mesh and two pictures. The steps are everybody's, and already here.
  assert.equal(asked.length,3);
  w.dispose();
});

test('choosing someone else swaps the figure and frees the last one',async t=>{
  files(t);
  const w=createWalker(null,()=>true,false,undefined,'student',false);
  assert.equal(await w.setResident('mum'),true);
  assert.equal(w.loaded,'mum');
  const freed=new Set(),watch=o=>o.addEventListener('dispose',()=>freed.add(o));
  const {geometry,material}=skin(w),{map,normalMap}=material;
  [geometry,material,map,normalMap].forEach(watch);
  // A quick second choice wins over the first.
  const first=w.setResident('guard'),second=w.setResident('kid');
  assert.equal(w.loaded,'mum');
  assert.deepEqual(await Promise.all([first,second]),[false,true]);
  assert.equal(w.loaded,'kid');
  assert.equal(freed.size,4);
  assert.equal(w.resident.drives,false);
  let draws=0;
  w.root.traverse(o=>{if(o.isMesh)draws++});
  assert.equal(draws,2);
  w.update(0,0,0,0,0,1/60,1);
  const b=bounds(w);
  assert.ok(b.max.y>1.2&&b.max.y<1.5,String(b.max.y));
  // Only the one who carries a bag has the draw for it.
  await w.setResident('student');
  draws=0;w.root.traverse(o=>{if(o.isMesh)draws++});
  assert.equal(draws,3);
  w.dispose();
  assert.equal(await w.setResident('mum'),false);
});
