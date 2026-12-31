import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {makeComputers} from '../school-computers.js';

for(const compact of [true,false])test('Elementary earcups share the keyboard sheet, compact='+compact,()=>{
  const old=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  let room;
  try{
    room=makeSchoolRoom(makeComputers,compact);
    const meshes=room.scene.children.filter(m=>m.isMesh);
    const sheet=meshes.find(m=>m.material.map?.image.width===320);
    assert.equal(sheet.material.map.image.height,112);
    assert.equal(sheet.geometry.index.count/6,32+19*2);
    // First left desk. Both cup centres should sample the same dark inset,
    // while the keyboard ends before the painted ring begins.
    const hit=(x,z)=>new Raycaster(new Vector3(x,.8,z),new Vector3(0,-1,0),0,.08)
      .intersectObject(sheet,false)[0].uv;
    for(const s of [-1,1]){
      const uv=hit(-.956-.295+s*.067,2);
      assert.ok(Math.abs(uv.x*320-300)<1&&Math.abs(uv.y*112-56)<1);
    }
    assert.ok(hit(-.956-.03+.171,2.105).x*320<=281);
    assert.equal(meshes.length,10);
    assert.ok(meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<18000);
  }finally{
    room?.dispose();
    if(old===undefined)delete globalThis.document;else globalThis.document=old;
  }
});
