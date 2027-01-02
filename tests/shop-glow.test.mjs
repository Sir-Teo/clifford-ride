import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {shopGlow} from '../shop-glow.js';
import {bakeStreetLights} from '../street-lighting.js';
import {bakeStrip,strip} from '../street-dusk.js';

// a front 14 m long that looks north, with its sill at y
function front(material,y=0,z=0){
  const g=new T.PlaneGeometry(14,3);
  g.rotateY(Math.PI);g.translate(0,y+1.5,z);
  return new T.Mesh(g,material);
}

test('a lit front throws light on the pavement before it and not behind it',()=>{
  const shop=new T.MeshStandardMaterial(),root=new T.Group();root.add(front(shop));root.updateMatrixWorld(true);
  const sources=shopGlow(root,{shop},[[shop,1.1]],()=>0);
  assert.ok(sources.length>=4&&sources.length<=6);
  for(const s of sources){assert.ok(Math.abs(s.z+1.2)<.01);assert.ok(Math.abs(s.x)<7)}
  const box=[-15.5,15.5,-15.5,15.5],{data}=bakeStreetLights(sources,box,31),at=(x,z)=>data[(z+15)*31+x+15];
  assert.ok(at(0,-2)>35&&at(0,-2)<170);
  assert.ok(at(0,-2)>at(0,-5));
  assert.equal(at(0,-9),0);
});

test('dark fronts, upper floors and other materials give nothing',()=>{
  const shop=new T.MeshStandardMaterial(),wall=new T.MeshStandardMaterial(),root=new T.Group();
  root.add(front(wall));
  assert.deepEqual(shopGlow(root,{shop},[[shop,1.1]],()=>0),[]);
  root.add(front(shop,6));root.updateMatrixWorld(true);
  assert.deepEqual(shopGlow(root,{shop},[[shop,1.1]],()=>0),[]);
  root.add(front(shop));root.updateMatrixWorld(true);
  assert.deepEqual(shopGlow(root,{shop},[],()=>0),[]);
  assert.ok(shopGlow(root,{shop},[[shop,1.1]],()=>0).length);
});

test('a source can be weaker than a lamp in both maps',()=>{
  const lamp={x:strip.x+10,z:strip.z+40,h:2.3},sum=g=>bakeStrip([{...lamp,gain:g}],[],()=>0,1).data.reduce((a,b)=>a+b,0);
  assert.ok(sum(.4)>0&&sum(.4)<.45*sum(1));
  assert.equal(sum(undefined),sum(1));
});
