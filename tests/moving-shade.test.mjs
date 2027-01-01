import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {parkingShade,movingShade} from '../parking-shade.js';

test('nearby moving and returned cars share one contact shade each frame',()=>{
  const {mesh,update}=movingShade(parkingShade(),4),eye=new T.Vector3(100,2,0);
  const cars=new T.InstancedMesh(mesh.geometry,mesh.material,3),left=new T.InstancedMesh(mesh.geometry,mesh.material,16);
  const m=new T.Matrix4();
  cars.setMatrixAt(0,m.makeTranslation(104,.2,3));
  cars.setMatrixAt(1,m.makeScale(0,0,0));
  cars.setMatrixAt(2,m.makeTranslation(300,0,0));
  left.count=1;left.setMatrixAt(0,m.makeTranslation(98,.1,-4));
  const player=new T.Object3D();player.visible=false;
  update(eye,player,[cars],[left]);
  assert.equal(mesh.count,2);
  assert.ok(Math.abs(mesh.instanceMatrix.array[13]-.2)<1e-6);
  assert.equal(mesh.instanceMatrix.array[28],98);
  player.visible=true;player.position.set(101,0,0);player.updateMatrixWorld();
  for(let i=1;i<9;i++)left.setMatrixAt(i,m);
  left.count=9;
  update(eye,player,[cars],[left]);
  assert.equal(mesh.count,4,'stops at its own room');
  assert.equal(mesh.instanceMatrix.array[12],101);
  left.count=0;player.visible=false;
  update(new T.Vector3(900,0,0),player,[cars],[left]);
  assert.equal(mesh.visible,false);
});
