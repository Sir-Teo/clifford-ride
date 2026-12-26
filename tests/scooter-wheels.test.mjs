import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../lib/three.module.min.js';
import {scooterWheels} from '../scooter-wheels.js';
import {scooterLamps} from '../scooter-lamps.js';

function scooter(){
  const pack=JSON.parse(readFileSync(new URL('../models/scooter.json',import.meta.url)));
  const {geo:g}=pack.head.cars[0],bytes=Buffer.from(pack.data,'base64');
  const at=([offset,count],Type)=>new Type(bytes.buffer,offset+bytes.byteOffset,count);
  const xyz=at(g.p,Uint16Array),norm=at(g.nn,Int8Array);
  const pos=new Float32Array(g.n*3),kind=new Float32Array(g.n);
  for(let i=0;i<g.n;i++){
    for(let k=0;k<3;k++){
      const sign=k===1?1:-1;
      pos[3*i+k]=sign*(g.mn[k]+xyz[4*i+k]*g.s[k]/65535);
      norm[4*i+k]*=sign;
    }
    kind[i]=norm[4*i+3];
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(pos,3));
  geometry.setAttribute('normal',new T.BufferAttribute(norm,4,true));
  geometry.setAttribute('uv',new T.BufferAttribute(at(g.u,Uint16Array),2,true));
  geometry.setAttribute('kind',new T.BufferAttribute(kind,1));
  geometry.setIndex(new T.BufferAttribute(at(g.lod[0],Uint16Array),1));
  return new T.InstancedMesh(geometry,new T.MeshStandardMaterial(),2);
}

test('the fitted tread arcs track both contact patches through a full revolution',()=>{
  const mesh=scooter(),g=mesh.geometry;
  const original=g.attributes.position,oldIndex=g.index;
  scooterLamps(mesh);
  const lampKey=mesh.material.customProgramCacheKey();
  const roll=scooterWheels(mesh);
  assert(mesh.material.customProgramCacheKey().startsWith(lampKey));
  assert.notEqual(g.index,oldIndex);
  const {position:p,wheelHub,brake,wheelRoll}=g.attributes;
  const {front,rear,radius,frontLift,rearLift}=mesh.userData.axles;
  assert.equal(brake.count,2);
  assert.equal(original.count,9264);
  assert.equal(oldIndex.count,32988);
  assert(p.count>original.count);
  assert(mesh.customDepthMaterial.isMeshDepthMaterial);
  for(const i of g.index.array)assert(i<p.count);
  for(const [z,lift] of [[front,frontLift],[-rear,rearLift]]){
    // The scan flattens where it met the floor. Check the side arcs.
    let contacts=0;
    for(let i=0;i<original.count;i++){
      const dz=original.getZ(i)-z,dy=original.getY(i)-radius+lift;
      if(dy<0&&Math.abs(dz)>.10&&Math.abs(Math.hypot(dy,dz)-radius)<.004)contacts++;
    }
    assert(contacts>=4);
    for(let j=0;j<72;j++){
      roll(0,2*Math.PI*radius*j/72);
      let bottom=Infinity;
      for(let i=original.count;i<p.count;i++){
        if(Math.abs(wheelHub.getY(i)-z)>.001)continue;
        const y=wheelHub.getX(i);
        const dy=(p.getY(i)-y)*wheelRoll.getX(0)-(p.getZ(i)-z)*wheelRoll.getY(0);
        bottom=Math.min(bottom,y+dy+lift);
      }
      assert(Math.abs(bottom)<.001);
    }
  }
});

test('cumulative travel survives a change of instance slot and resets at spawn',()=>{
  const mesh=scooter();
  mesh.count=0;
  const roll=scooterWheels(mesh),phase=mesh.geometry.attributes.wheelRoll;
  const d=mesh.userData.axles.radius*Math.PI/2;
  roll(1,d);roll(1,d);
  assert.equal(phase.getY(1),1);
  assert.equal(phase.getX(0),1);
  roll(0,d);roll(1,0);
  assert.equal(phase.getY(0),1);
  assert.equal(phase.getX(1),1);
  roll(0,-d);
  assert.equal(phase.getY(0),-1);
});

test('fallback models and absent geometry keep their original shader',()=>{
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),1);
  const before=mesh.material.onBeforeCompile;
  scooterWheels(mesh)(0,1);
  assert.equal(mesh.material.onBeforeCompile,before);
  assert.equal(mesh.userData.axles,undefined);
  scooterWheels(null)(0,1);
});
