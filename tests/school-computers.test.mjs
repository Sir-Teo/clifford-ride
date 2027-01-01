import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {makeComputers} from '../school-computers.js';

for(const compact of [true,false])test('Elementary cabinets, headsets and monitor labels share the keyboard sheet, compact='+compact,()=>{
  const old=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  let room;
  try{
    room=makeSchoolRoom(makeComputers,compact);
    const meshes=room.scene.children.filter(m=>m.isMesh);
    const sheet=meshes.find(m=>m.material.map?.image.width===320);
    assert.equal(sheet.material.map.image.height,112);
    assert.equal(sheet.geometry.index.count/6,32+19*2+28+32);
    // First left desk. Both cup centres should sample the same dark inset,
    // while the keyboard ends before the painted ring begins.
    const hit=(x,z)=>new Raycaster(new Vector3(x,.8,z),new Vector3(0,-1,0),0,.08)
      .intersectObject(sheet,false)[0].uv;
    for(const s of [-1,1]){
      const uv=hit(-.956-.295+s*.067,2);
      assert.ok(Math.abs(uv.x*320-300)<1&&Math.abs(uv.y*112-56)<1);
    }
    assert.ok(hit(-.956-.03+.171,2.105).x*320<=281);
    // The 28 conventional monitors use the top of the same margin.
    // The bright band and upper grille must clear the housing and stem.
    for(const [y,v] of [[.972,24.5],[1.02,15.5],[1.084,3.5]]){
      const face=new Raycaster(new Vector3(-.956,y,1.7),new Vector3(0,0,1),0,.2)
        .intersectObjects(meshes,false)[0];
      assert.equal(face.object,sheet);
      assert.ok(Math.abs(face.uv.x*320-300)<.1&&Math.abs((1-face.uv.y)*112-v)<.1);
    }
    // From the monitor backs, the cabinet vents face the aisle and
    // the rails define an open slot through each desk, including row one.
    for(const x of [-.956,.956])for(const z of [2,3.5,5,6.5]){
      const rear=(u,y)=>new Raycaster(new Vector3(x+u,y,z-.4),new Vector3(0,0,1),0,.75)
        .intersectObjects(meshes,false)[0];
      const vent=rear(.306,.349);
      assert.equal(vent.object,sheet);
      assert.ok(Math.abs(vent.uv.x*320-300)<.01&&Math.abs(vent.uv.y*112-20)<.01);
      assert.ok(rear(0,.25)&&!rear(0,.452)&&rear(0,.613));
    }
    assert.equal(meshes.length,10);
    // Includes the switches, sockets and other small wall fittings.
    assert.ok(meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<17620);
  }finally{
    room?.dispose();
    if(old===undefined)delete globalThis.document;else globalThis.document=old;
  }
});
