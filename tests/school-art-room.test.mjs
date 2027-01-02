import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {makeArt} from '../school-studios.js';

for(const compact of [true,false])test('Easel ledges, drawing table cable and six sloping paint trays, compact='+compact,()=>{
  const old=globalThis.document,grad={addColorStop(){}};
  const ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  let room;
  try{
    room=makeSchoolRoom(makeArt,compact);
    const meshes=room.scene.children.filter(m=>m.isMesh);
    assert.equal(meshes.length,9);
    // Includes the switches, sockets and other small wall fittings.
    assert.ok(meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<31600);
    // The dark fold sits just proud of the slanted sheet. Both ledges
    // have visible flecks on the front instead of buried in the wood.
    const ledge=(y,z)=>new Raycaster(new Vector3(-3.85,y,z),new Vector3(-1,0,0),0,.21)
      .intersectObjects(meshes,false)[0];
    assert.ok(Math.abs(ledge(.539,5.639).point.x+4.016)<.0001);
    assert.ok(Math.abs(ledge(.49,5.663).point.x+4.018)<.0001);
    assert.ok(!ledge(.404,5.631));
    for(const z of [5.958,7.508])
      assert.ok(ledge(.606,z).distance<ledge(.591,z).distance-.002);
    // Both sides of the loop and the raised crossing above the first table.
    const cable=(u,v)=>new Raycaster(new Vector3(-1.95+u,.9,3.4+v),new Vector3(0,-1,0),0,.12)
      .intersectObjects(meshes,false)[0].point.y;
    assert.ok(cable(-.081,.013)>.806&&cable(-.088,-.112)>.806);
    assert.ok(cable(-.17,-.045)>.811);
    assert.ok(cable(-.106,-.044)<.804);
    const label=new Raycaster(new Vector3(-2.08,.83,3.159),new Vector3(1,0,0),0,.13)
      .intersectObjects(meshes,false)[0];
    assert.ok(Math.abs(label.point.x+1.956)<.0001);
    for(const [a,b] of [[2.41,3.723],[7.572,9.268]]){
      for(const [i,z] of [a+.424,a+.91,b+.161].entries()){
        const x=i===2?4.687:4.711,y=i===2?.836:.86;
        const front=h=>new Raycaster(new Vector3(x-.2,y+h,z),new Vector3(1,0,0),0,.15)
          .intersectObjects(meshes,false)[0];
        const low=front(.012),high=front(.047);
        assert.equal(low.object.material.map.image.width,compact?512:768);
        assert.equal(high.object,low.object);
        assert.ok(Math.abs(low.point.x-high.point.x-.0049)<.0001);
        assert.ok(room.floors[0].safe(3.57,z));
      }
    }
  }finally{
    room?.dispose();
    if(old===undefined)delete globalThis.document;else globalThis.document=old;
  }
});
