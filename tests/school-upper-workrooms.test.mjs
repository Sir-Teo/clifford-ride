import test from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {makeComputers} from '../school-computers.js';
import {makeRobotics} from '../school-robotics.js';

const labs=[
  [makeComputers,10,18500,[[0,1.38],[0,7.93]]],
  [makeRobotics,12,25000,[[-1.1,1.96],[0,1.96],[0,2.79],[0,5.16]]]
];
for(const [make,batches,limit,aisle] of labs)for(const compact of [true,false]){
  test(make.name+' opens onto a flush landing, compact='+compact,()=>{
    const old=globalThis.document,gradient={addColorStop(){}};
    const g=new Proxy({createLinearGradient:()=>gradient},{get:(o,k)=>o[k]??(()=>{})});
    globalThis.document={createElement:()=>({getContext:()=>g})};
    let room;
    try{
      room=makeSchoolRoom(W=>{
        W.plane('plain',-5.65,0,1.38,1.7,4);
        make(W);
      },compact);
      const meshes=room.scene.children.filter(m=>m.isMesh);
      assert.ok(meshes.length<=batches);
      assert.ok(meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)-2<limit);

      // Test both faces, including the low skirting and the poster height.
      for(const m of meshes)m.material.side=DoubleSide;
      const hit=(y,z)=>new Raycaster(new Vector3(-5.2,y,z),new Vector3(1,0,0),0,.78)
        .intersectObjects(meshes,false).length>0;
      for(const y of [.07,.72,1.6,2.45]){
        for(const z of [.51,.96,1.38,1.86,2.25])assert.ok(!hit(y,z),'opening '+[y,z]);
        for(const z of [.49,2.27])assert.ok(hit(y,z),'jamb '+[y,z]);
      }
      assert.ok(hit(2.47,1.38),'lintel');

      const floor=room.floors[0],p={x:-5,z:1.38};
      const route=[[-5,1.38],[-1.1,1.38],...aisle];
      for(const [x,z] of route.concat(route.slice(0,-1).reverse())){
        for(let i=Math.ceil(Math.hypot(x-p.x,z-p.z)/.095);i>0;i--){
          floor.move(p,(x-p.x)/i,(z-p.z)/i);
          assert.ok(floor.safe(p.x,p.z));
        }
        assert.ok(Math.hypot(x-p.x,z-p.z)<.001,'reach '+[x,z]+' from '+[p.x,p.z]);
      }
    }finally{room?.dispose();globalThis.document=old}
  });
}
