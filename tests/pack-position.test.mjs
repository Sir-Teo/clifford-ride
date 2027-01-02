import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {dropUploadedArray} from '../static-storage.js';
import {packScene} from '../pack-position.js';

const geometry=points=>{
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(points),3));
  g.attributes.position.onUpload(dropUploadedArray);
  return g;
};
const packed=(...list)=>packScene(new T.Group().add(...list.map(g=>new T.Mesh(g,new T.MeshStandardMaterial()))));
// The same arithmetic as the vertex shader.
function unpack(g,i){
  const {position:p,positionRest}=g.attributes,rest=positionRest.getX(i);
  assert.notEqual(rest,0);
  return [p.getX(i)/16+(rest>>1&63)/1024,96+p.getY(i)/256+(rest>>13&7)/2048,p.getZ(i)/16+(rest>>7&63)/1024];
}

test('packed positions stay within half a millimetre across the estate',()=>{
  const points=[0,0,0,-.001,-.001,-.001];
  for(let i=0;i<3000;i++)points.push(1900*Math.sin(i*7.1),96+125*Math.sin(i*3.7),1900*Math.cos(i*5.3));
  const g=geometry(points),sphere=(g.computeBoundingSphere(),g.boundingSphere.clone());
  assert.equal(packed(g),4*points.length/3);
  assert.equal(g.attributes.position.count,points.length/3);
  assert.equal(g.attributes.position.data.array.byteLength,8*points.length/3);
  assert.ok(g.boundingSphere.equals(sphere));
  for(let i=0;i<points.length/3;i++){
    const q=unpack(g,i);
    for(let k=0;k<3;k++)assert.ok(Math.abs(q[k]-points[3*i+k])<=(k===1?.00026:.00055));
  }
});

test('positions outside the shared grid keep their floats',()=>{
  for(const p of [[3000,0,0],[0,240,0],[0,0,-2500]]){
    const g=geometry([...Array(3000).fill(0),...p,1,1,1]);
    assert.equal(packed(g),0);
    assert.equal(g.attributes.position.array.constructor,Float32Array);
  }
});

test('every lit, flat and shadow program can read packed positions',()=>{
  for(const name of ['physical','lambert','phong','basic','depth'])
    assert.match(T.ShaderLib[name].vertexShader,/^attribute float positionRest;[^]*#define position unpackPosition/);
});

test('tiles sharing one position stay shared, and readable attributes stay as they are',()=>{
  const a=geometry(Array(3000).fill(1)),b=new T.BufferGeometry();
  b.setAttribute('position',a.attributes.position);
  const kept=geometry(Array(3000).fill(1));
  kept.attributes.position.onUpload(()=>{});
  packed(a,b,kept);
  assert.equal(a.attributes.position,b.attributes.position);
  assert.equal(a.attributes.position.data.stride,4);
  assert.ok(kept.attributes.position.array instanceof Float32Array);
});

test('a tile inside the grid does not pack a shared list which reaches beyond it',()=>{
  const near=geometry([...Array(3000).fill(0),-2350,60,0,1,1,1]),far=new T.BufferGeometry();
  far.setAttribute('position',near.attributes.position);
  // As in terrainTiles: each tile carries its own bounds only.
  near.boundingBox=new T.Box3(new T.Vector3(-1,-1,-1),new T.Vector3(1,1,1));
  far.boundingBox=new T.Box3(new T.Vector3(-2350,0,-1),new T.Vector3(-1174,94,1));
  assert.equal(packed(near,far),0);
  assert.equal(far.attributes.position.array.constructor,Float32Array);
});
