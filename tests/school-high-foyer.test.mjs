import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSchoolRoom} from '../school-room.js';
import {highFoyer} from '../school-high-foyer.js';
import {secondaryWing} from '../school-ca-link.js';

for(const compact of [true,false]){
  test('Secondary corridor trim fits three existing materials, compact='+compact,()=>{
    const room=makeSchoolRoom(W=>{
      W.mats.hallPanes=W.mats.glow.clone();
      highFoyer(W);
    },compact);
    try{
      const meshes=room.scene.children.filter(m=>m.isMesh);
      assert.equal(meshes.length,3);
      assert.ok(meshes.every(m=>!m.material.map));
      const triangles=meshes.reduce((n,m)=>n+m.geometry.index.count/3,0);
      assert.ok(triangles<1500,String(triangles));
    }finally{room.dispose()}
  });

  test('Secondary pier and bags leave each approach clear, compact='+compact,()=>{
    const gradient={addColorStop(){}};
    const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
      {get:(o,k)=>o[k]??(()=>{})});
    const previous=globalThis.document;
    globalThis.document={createElement:()=>({getContext:()=>g})};
    let room;
    try{room=makeSchoolRoom(secondaryWing,compact)}
    finally{if(previous)globalThis.document=previous;else delete globalThis.document}
    try{
      const [floor]=room.floors;
      for(const [x,z] of [[1.746,-5.159],[1.866,-4.562],[1.889,-1.565],[1.992,-5.727]])
        assert.equal(floor.safe(x,z),false);
      for(let i=0;i<=173;i++)for(const x of [-.62,0,.62])
        assert.ok(floor.safe(x,-.67-.05*i),String(i));
      for(const z of [-6.77,-6.91,-7.05])for(let i=0;i<=60;i++)
        assert.ok(floor.safe(i*.05,z),'CA approach '+i);
      // The science gallery now opens directly opposite CA.
      for(let i=0;i<=40;i++)for(const z of [-6.77,-6.91,-7.05])
        assert.ok(floor.safe(-i*.05,z),'east gallery '+i);
    }finally{room.dispose()}
  });
}
