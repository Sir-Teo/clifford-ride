import test from 'node:test';
import assert from 'node:assert/strict';
import {makeClassroom} from '../school-classroom.js';
import {makeSchoolRoom} from '../school-room.js';
import {Vector3,Raycaster} from '../lib/three.module.min.js';

for(const compact of [true,false])test('Upper Elementary chair cover by the doorway, compact='+compact,t=>{
  const saved=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  t.after(()=>{if(saved)globalThis.document=saved;else delete globalThis.document});
  const room=makeSchoolRoom(makeClassroom,compact);
  t.after(()=>room.dispose());
  const meshes=room.scene.children.filter(m=>m.isMesh);
  // Includes the yellow diamond sign in the hall outside.
  assert.ok(meshes.length<=14&&meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<23330);
  // Both ends of the low stretcher meet posts that reach the seat.
  const frame=(u,y)=>new Raycaster(new Vector3(1.356+u,y,-11),new Vector3(0,0,-1),0,.4)
    .intersectObjects(meshes,false).length>0;
  for(const u of [0,-.132,.132]){
    assert.ok(frame(u,.165));
    assert.ok(!frame(u,.12)&&!frame(u,.21));
  }
  for(const u of [-.156,.156])assert.ok(frame(u,.165)&&frame(u,.42));
  // At the V the middle of the sheet is exposed, but the sides show
  // only black cloth. Higher up, both corners of the fold are visible.
  const front=(u,y)=>new Raycaster(new Vector3(1.356+u,y,-10.9),new Vector3(0,0,-1),0,.4)
    .intersectObjects(meshes,false)[0].point.z;
  for(const s of [-1,1]){
    assert.ok(front(0,.59)>front(s*.089,.59)+.003);
    assert.ok(Math.abs(front(s*.089,.725)+11.0989)<.0001);
  }
});
