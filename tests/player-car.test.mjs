import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {makePlayerCar} from '../player-car.js';
import {prepareRollingWheels} from '../wheels.js';
import {carLow,tintPaint} from '../models.js';
import pack from '../models/cars.json' with {type:'json'};

function sedan(){
  const bytes=Buffer.from(pack.data,'base64'),{geo:g}=pack.head.cars[0];
  const p=new T.BufferAttribute(new Float32Array(g.n*3),3);
  const kind=new T.BufferAttribute(new Float32Array(g.n),1);
  for(let i=0;i<g.n;i++){
    for(let k=0;k<3;k++)p.array[i*3+k]=g.mn[k]+g.s[k]*bytes.readUInt16LE(g.p[0]+8*i+2*k)/65535;
    kind.setX(i,bytes[g.nn[0]+4*i+3]);
  }
  return new T.BufferGeometry().setAttribute('position',p).setAttribute('kind',kind);
}

const start={x:243,y:34,z:-211,h:Math.PI/2,pitch:.08,bank:-.018,dt:.05};
for(const low of [false,true])test('driver pose and lamps stay independent of '+(low?'low-data traffic':'sedan traffic'),()=>{
  const g=low?carLow().g:sedan(),S=new T.Scene();
  const moving=tintPaint(new T.MeshStandardMaterial({vertexColors:true}),true);
  const traffic=new T.InstancedMesh(g.clone(),moving,1);
  prepareRollingWheels([traffic]);
  const key=moving.customProgramCacheKey(),prepare=moving.onBeforeCompile;
  const {root,axles,lighting,update,halfWidth,halfLength}=makePlayerCar({S,CARS:{cars:[[g]],moving}});
  assert.ok(!root.visible&&S.children.includes(root));
  assert.ok(Math.abs(halfWidth-(low?1.0296:.9699))<.001&&Math.abs(halfLength-(low?2.329:2.387))<.001);
  assert.equal(moving.onBeforeCompile,prepare);
  assert.equal(moving.customProgramCacheKey(),key);
  assert.equal(g.attributes.wheelHub,undefined);
  assert.equal(g.attributes.plate,undefined);
  assert.ok(axles.radius>.32&&axles.radius<.35);
  const shader={...T.ShaderLib.standard,uniforms:{}};
  root.material.onBeforeCompile(shader);
  assert.equal(shader.vertexShader.match(/vec3 wheelRotation\(/g).length,1);
  const {wheelRoll,brake,turn}=root.geometry.attributes;

  update({...start,steer:.11,travel:axles.radius*Math.PI/2,brake:true,night:.83});
  assert.deepEqual(root.position.toArray(),[start.x,start.y,start.z]);
  assert.ok(root.getWorldDirection(new T.Vector3()).x>.99);
  assert.equal(root.rotation.x,-start.pitch);
  assert.equal(root.rotation.z,start.bank);
  assert.equal(wheelRoll.getY(0),1);
  assert.ok(wheelRoll.getW(0)<wheelRoll.getZ(0)&&wheelRoll.getZ(0)<0);
  assert.equal(brake.getX(0),1);
  assert.equal(turn.getX(0),-1);
  assert.equal(shader.uniforms.carL.value,.83);
  assert.ok(lighting.axles===axles&&lighting.braking&&lighting.flash===-1);
  for(let i=0;i<8;i++)update({...start,steer:.11});
  assert.equal(turn.getX(0),0);

  update({...start,h:0,travel:-axles.radius*Math.PI/2,steer:-.1});
  assert.equal(wheelRoll.getX(0),1);
  assert.equal(turn.getX(0),1);
  assert.ok(root.getWorldDirection(new T.Vector3()).z<-.99);
  assert.equal(brake.getX(0),0);
  if(!low)assert.equal(shader.uniforms.reversing.value,1);
  update(start);
  assert.equal(turn.getX(0),0);
  assert.equal(Math.abs(wheelRoll.getW(0)),0);
});
