import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSchoolRoom} from '../school-room.js';
import {makeCultureRoom} from '../school-culture-rooms.js';
import {doorZ,width} from '../international-plan.js';

for(const compact of [true,false])for(const id of ['cafe','peace','culture']){
  test(id+' fifth-floor walk and display access in '+(compact?'compact':'full'),()=>{
    const prev=globalThis.document,gradient={addColorStop(){}};
    const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
      {get:(o,k)=>o[k]??(()=>{})});
    globalThis.document={createElement:()=>({getContext:()=>g})};
    let room;
    try{
      room=makeSchoolRoom(W=>makeCultureRoom(W,id),compact);
      const floor=room.floors[0],meshes=room.scene.children.filter(m=>m.isMesh);
      function line(x,z,a,b){
        const n=Math.ceil(Math.hypot(x-a,z-b)/.025);
        for(let i=0;i<=n;i++){
          const X=x+(a-x)*i/n,Z=z+(b-z)*i/n;
          assert.ok(floor.safe(X,Z),'blocked at '+[X,Z]);
        }
      }
      line(-width/2+.32,doorZ,3.682,doorZ);
      line(0,doorZ,0,9.035);
      line(-3.223,8.877,3.223,8.877);
      for(const s of [-1,1]){
        if(id==='cafe'){
          line(2.496*s,doorZ,2.496*s,7.024);
          line(0,4.586,s*2.496,4.586);
          line(0,6.975,s*3.371,6.975);
          assert.ok(!floor.safe(3.578*s,3.573),'easel');
          assert.ok(!floor.safe(1.837*s,7.866),'café table');
        }else{
          const aisle=id==='peace'?5.175:5.146;
          line(0,aisle,s*3.886,aisle);
          line(s*3.886,2.817,s*3.886,8.765);
          assert.ok(!floor.safe(2*s,id==='peace'?4.084:3.634),'desk');
        }
      }
      if(id==='peace')assert.ok(!floor.safe(2.414,2.535),'lectern');
      if(id==='culture')assert.ok(!floor.safe(-1.994,6.857),'tea service');
      const triangles=meshes.reduce((n,m)=>n+m.geometry.index.count/3,0);
      assert.ok(meshes.length<=8&&triangles<25000,[meshes.length,triangles].join(' '));
      for(const m of meshes)assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
    }finally{
      room?.dispose();
      if(prev)globalThis.document=prev;
      else delete globalThis.document;
    }
  });
}
