import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSchoolRoom} from '../school-room.js';
import {makeBridges} from '../school-bridges.js';

for(const compact of [true,false])test('204 has clear paths around the four bridge stations in '+(compact?'compact':'full'),()=>{
  const prev=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  let room;
  try{
    room=makeSchoolRoom(makeBridges,compact);
    const floor=room.floors[0],meshes=room.scene.children.filter(m=>m.isMesh);
    const line=(x,z,a,b)=>{
      const n=Math.ceil(Math.hypot(x-a,z-b)/.025);
      for(let i=0;i<=n;i++){
        const X=x+(a-x)*i/n,Z=z+(b-z)*i/n;
        assert.ok(floor.safe(X,Z),'blocked at '+[X,Z]);
      }
    };
    line(-4.48,1.46,0,1.46);
    line(0,1.46,0,8.95);
    for(const z of [5.12,8.4])line(-3.76,z,3.76,z);
    for(const s of [-1,1]){
      line(s*3.76,2.5,s*3.76,8.65);
      for(const z of [3.19,6.77])assert.equal(floor.safe(s*.99,z),false,'desk collision');
    }
    const triangles=meshes.reduce((n,m)=>n+m.geometry.index.count/3,0);
    assert.ok(meshes.length<=6&&triangles<21000,[meshes.length,triangles].join(' '));
    for(const m of meshes)assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
  }finally{
    room?.dispose();
    if(prev)globalThis.document=prev;
    else delete globalThis.document;
  }
});
