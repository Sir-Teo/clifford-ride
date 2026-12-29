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
    w.update(15,7,21,h,0,0,1);
    const b=bounds(w);
    assert.ok(Math.abs(b.min.y-7)<.005&&Math.abs(b.max.y-8.72)<.02);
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
    const step=()=>w.update(0,0,0,0,speed/60,1/60,1);
    for(let i=0;i<60;i++)step();
    if(speed===2.2)assert.ok(Math.abs(w.stepLength-.76)<.001);
    if(speed===5.4)assert.ok(Math.abs(w.stepLength-1.5)<.001);
    let low=1,high=-1;
    for(let i=0;i<22;i++){
      step();step();
      const b=bounds(w);
      assert.ok(b.max.y>1.55&&b.max.y<1.74&&b.min.y>-.016);
      high=Math.max(high,b.min.y);low=Math.min(low,b.min.y);
    }
    assert.ok(low<.004);
    if(speed<3)assert.ok(high<.012);
    else assert.ok(high>.018);
  }
  assert.equal(requests,2);
  w.dispose();
});
