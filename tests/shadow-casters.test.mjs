// Shared materials and leafy batches keep their shadows in the merged world.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';

function merged(names){
  const scene=new T.Scene();
  for(const [i,name] of names.entries()){
    const b=W.buf(name,i*1100,0),x=i*1100,n=[0,1,0];
    b.quad([x,3,0],[x+1,3,0],[x+1,3,1],[x,3,1],n,[[0,0],[1,0],[1,1],[0,1]],[1,1,1]);
  }
  W.flush(scene);
  const found=new Map();
  scene.traverse(m=>{
    if(!m.isMesh)return;
    const x=m.geometry.boundingBox?.min.x??(m.geometry.computeBoundingBox(),m.geometry.boundingBox.min.x);
    found.set(names[Math.round(x/1100)],m.castShadow);
  });
  return found;
}

test('white walls cast shadows while the shop produce sharing their paint stays out of the shadow pass',()=>{
  W.mats.white=new T.MeshStandardMaterial();
  W.mats.shopProduce=W.mats.white;
  W.mats.road=new T.MeshStandardMaterial();
  const casts=merged(['white','shopProduce','road']);
  assert.equal(casts.get('white'),true);
  assert.equal(casts.get('shopProduce'),false);
  assert.equal(casts.get('road'),false);
});

test('palm fronds, hedge sprays and lakeside plants shade the paving below',()=>{
  const names=['vergeSprays','gardenLeaf','gardenSpray','lakeLeaves','dquFoliage'];
  for(const name of names)W.mats[name]=new T.MeshStandardMaterial({alphaTest:.4});
  const casts=merged(names);
  for(const name of names)assert.equal(casts.get(name),true,name);
});
