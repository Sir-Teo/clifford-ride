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

test('the built-in walker faces the direction of travel, fades and can be removed',()=>{
  const w=createWalker({ground:(x,z)=>.03*x-.01*z}),scene=new T.Scene();
  scene.add(w.root);
  for(const h of [0,Math.PI/2,-Math.PI*.75]){
    // The first frames settle the feet.
    for(let i=0;i<30;i++)w.update(15,7,21,h,0,1/60,1);
    const b=bounds(w);
    // The body now breathes and shifts its weight, so the head moves a little.
    assert.ok(Math.abs(b.min.y-7)<.005&&Math.abs(b.max.y-8.7)<.03,`${b.min.y} ${b.max.y}`);
    const forward=new T.Vector3(0,0,1).applyQuaternion(w.root.quaternion);
    assert.ok(Math.abs(forward.x-Math.sin(h))+Math.abs(forward.z+Math.cos(h))<1e-6);
  }
  w.update(0,0,0,0,.03,1/60,.3);
  assert.equal(skin(w).material.opacity,.3);
  assert.equal(skin(w).castShadow,false);
  w.dispose();w.dispose();
  assert.equal(scene.children.length,0);
});

test('the packed adult loads on first visible step and both shoes clear the floor',async t=>{
  let requests=0;
  const original=globalThis.Image;
  t.after(()=>{if(original)globalThis.Image=original;else delete globalThis.Image});
  globalThis.Image=class{set src(path){this.onload()}};
  t.mock.method(globalThis,'fetch',async path=>{
    requests++;
    return new Response(readFileSync(new URL('../'+path,import.meta.url)));
  });
  const w=createWalker();
  w.update(0,0,0,0,0,.016,0);
  assert.equal(requests,0);
  w.update(0,0,0,0,0,.016,1);
  await new Promise(resolve=>setImmediate(resolve));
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
  assert.equal(requests,2);
  w.dispose();
});

test('choosing someone else swaps the figure and frees the last one',async t=>{
  const original=globalThis.Image;
  t.after(()=>{if(original)globalThis.Image=original;else delete globalThis.Image});
  globalThis.Image=class{set src(path){this.onload()}};
  t.mock.method(globalThis,'fetch',async path=>new Response(readFileSync(new URL('../'+path,import.meta.url))));
  const w=createWalker(null,()=>true,undefined,undefined,'student',false);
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
