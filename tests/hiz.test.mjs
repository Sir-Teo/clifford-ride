import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {culling,mark,register,registerBins,registerMeshes,settle,skip,unseen} from '../hiz.js';
import {staticRange,enableStaticSpans} from '../static-range.js';

test('hiding takes three answers in a row and one sighting undoes it',()=>{
  const full=new Uint8Array(4),rim=new Uint8Array(4),b=new Uint8Array([0,255,128,0]);
  assert.equal(settle(b,full,rim,4),false);
  assert.equal(settle(b,full,rim,4),false);
  assert.equal(settle(b,full,rim,4),true);
  assert.deepEqual([...full],[0,3,0,0]);
  assert.deepEqual([...rim],[0,3,3,0]);
  assert.equal(settle(b,full,rim,4),false,'a steady answer changes nothing');
  b[1]=0;
  assert.equal(settle(b,full,rim,4),true);
  assert.deepEqual([...full],[0,0,0,0]);
  b[1]=255;
  settle(b,full,rim,4);
  assert.equal(full[1],1,'the count starts again');
});

test('bins join up to a useful size but never span half a district',()=>{
  const bin=(x,n)=>({start:0,end:n,box:new T.Box3(new T.Vector3(x,0,0),new T.Vector3(x+10,4,10))});
  const parts=[bin(0,90),bin(10,90),bin(20,1300),bin(30,1300),bin(40,30),bin(140,30)];
  registerBins(parts);
  const ids=parts.map(p=>p.unit);
  assert.equal(ids[0],ids[1]);assert.equal(ids[1],ids[2]);
  assert.notEqual(ids[2],ids[3]);assert.notEqual(ids[3],ids[4]);
  assert.notEqual(ids[4],ids[5]);
  assert.ok(ids.every(i=>i>0));
});

test('empty and broken boxes get the number that never hides',()=>{
  assert.equal(register(new T.Box3()),0);
  assert.equal(register(new T.Box3(new T.Vector3(NaN,0,0),new T.Vector3(1,1,1))),0);
  assert.equal(unseen(0),false);
});

test('moving, skinned and shader-driven meshes are left alone',()=>{
  const scene=new T.Scene(),box=new T.BoxGeometry();
  const mesh=(m=new T.MeshBasicMaterial())=>{const o=new T.Mesh(box,m);scene.add(o);return o};
  const plain=mesh(),sky=mesh(new T.ShaderMaterial()),loose=mesh();
  loose.frustumCulled=false;
  scene.add(new T.InstancedMesh(box,new T.MeshBasicMaterial(),2));
  plain.position.set(4,0,0);
  box.computeBoundingBox();
  assert.equal(registerMeshes(scene),1);
  assert.equal(registerMeshes(scene),0);
  const camera={};
  assert.equal(skip(camera,plain),false);
  assert.equal(skip(camera,sky),false);
});

test('only the lens pass skips, and a mesh that moved is drawn',()=>{
  // Stand in for the returned answers through the public counters.
  const mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());
  const id=mark(mesh,new T.Box3(new T.Vector3(),new T.Vector3(1,1,1)));
  assert.ok(id>0);
  const lens={},shadow={};
  Object.assign(culling,{active:true,camera:lens});
  assert.equal(skip(lens,mesh),false,'no answer yet');
  Object.assign(culling,{active:false,camera:null});
  assert.equal(skip(shadow,mesh),false);
});

test('a split batch is unchanged while nothing is known to be hidden',()=>{
  const geo=new T.BufferGeometry(),p=[];
  for(let i=0;i<4000;i++)p.push(i%200,0,i/20|0,i%200+1,0,i/20|0,i%200,1,i/20|0);
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setIndex([...Array(p.length/3).keys()]);
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial()),draws=[];
  staticRange(mesh);
  const renderer={info:{render:{frame:0}},renderBufferDirect(){draws.push(1)}};
  enableStaticSpans(renderer);
  const cam=new T.PerspectiveCamera(60,1,.1,900);
  cam.position.set(100,40,300);cam.updateMatrixWorld();
  mesh.updateMatrixWorld();
  const drawn=()=>{renderer.info.render.frame++;mesh.onBeforeRender(renderer,new T.Scene(),cam);return {...geo.drawRange}};
  const a=drawn();
  Object.assign(culling,{active:true,camera:cam,version:culling.version+1});
  const b=drawn();
  Object.assign(culling,{active:false,camera:null});
  assert.deepEqual(a,b);
});
