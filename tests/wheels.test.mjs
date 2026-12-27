import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../lib/three.module.min.js';
import {prepareRollingWheels} from '../wheels.js';

const pack=JSON.parse(readFileSync(new URL('../models/cars.json',import.meta.url)));
const bytes=Buffer.from(pack.data,'base64');
const paint=new T.MeshStandardMaterial();
const cars=pack.head.cars.map(({geo:g,name})=>{
  const position=new T.BufferAttribute(new Float32Array(g.n*3),3);
  const kind=new T.BufferAttribute(new Float32Array(g.n),1);
  for(let i=0;i<g.n;i++){
    for(let k=0;k<3;k++){
      position.array[i*3+k]=g.mn[k]+g.s[k]*bytes.readUInt16LE(g.p[0]+8*i+2*k)/65535;
    }
    kind.setX(i,bytes[g.nn[0]+4*i+3]);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',position);
  geometry.setAttribute('kind',kind);
  const mesh=new T.InstancedMesh(geometry,paint,2);
  mesh.name=name;
  return mesh;
});
const roll=prepareRollingWheels(cars);

test('all four wheels of each packed car spin about their own centres',()=>{
  assert.equal(cars.length,8);
  for(const mesh of cars){
    const {front,rear,radius}=mesh.userData.axles;
    assert(radius>.27&&radius<.42);
    assert(front>1&&front<1.65&&rear>1.2&&rear<1.5);
    const {position,kind,wheelHub}=mesh.geometry.attributes;
    const rims=[0,0,0,0];
    for(let i=0;i<kind.count;i++){
      const y=wheelHub.getX(i),z=wheelHub.getY(i);
      if(kind.getX(i)!==3){
        assert(y===0&&z===0,'body stays fixed');
        continue;
      }
      assert(Math.abs(z-(position.getZ(i)>0?front:-rear))<.01);
      assert(Math.abs(y-radius)<.002);
      const r=Math.hypot(y-position.getY(i),z-position.getZ(i));
      const corner=(position.getX(i)>0?1:0)+(position.getZ(i)>0?2:0);
      rims[corner]=Math.max(rims[corner],r);
    }
    for(const r of rims)assert(Math.abs(r-radius)<.0002,mesh.name);
  }
});

test('a forward quarter-turn carries the contact patch backward and reverse undoes it',()=>{
  for(const mesh of cars){
    const {radius}=mesh.userData.axles;
    const spin=mesh.geometry.attributes.wheelRoll;
    const distance=Math.PI*radius/2;
    roll(mesh,0,0);
    assert.equal(spin.version,0);
    for(let i=0;i<25;i++)roll(mesh,0,distance/25);
    // Local (y,z) = (-R,0) rotates to (0,-R) about the positive X axis.
    assert(Math.abs(spin.getX(0))<1e-6);
    assert.equal(spin.getY(0),1);
    assert.equal(spin.getX(1),1);
    assert.equal(spin.getY(1),0);
    roll(mesh,0,-distance);
    assert.equal(spin.getX(0),1);
    assert(Math.abs(spin.getY(0))<1e-6);
  }
});

test('an untagged fallback car keeps its geometry and paint',()=>{
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),1);
  const before=mesh.material.onBeforeCompile;
  const advance=prepareRollingWheels([mesh]);
  advance(mesh,0,1);
  assert.equal(mesh.material.onBeforeCompile,before);
  assert.equal(mesh.geometry.attributes.wheelRoll,undefined);
  assert.equal(mesh.userData.axles,undefined);
});

test('the front wheels share a turn centre while the inner wheel steers more sharply',()=>{
  for(const mesh of cars){
    const {front,rear,half}=mesh.userData.axles;
    const spin=mesh.geometry.attributes.wheelRoll;
    for(const k of [-.09,.09]){
      roll(mesh,0,0,k);
      const left=spin.getZ(0),right=spin.getW(0);
      assert.ok(left>right);
      assert.ok(Math.abs((front+rear)/left+half-1/k)<.00001);
      assert.ok(Math.abs((front+rear)/right-half-1/k)<.00001);
      assert.equal(spin.getX(0),1);
      assert.equal(spin.getZ(1),0);
      assert.equal(spin.getW(1),0);
    }
    roll(mesh,0,.1,20);
    assert.ok(spin.getZ(0)<=.421&&spin.getW(0)>0);
    roll(mesh,0,0);
    assert.equal(spin.getZ(0),0);
    assert.equal(spin.getW(0),0);
  }
});
