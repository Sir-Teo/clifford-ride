import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {makeShowcase} from '../school-recipe-room.js';
import {upperLessons} from '../international-plan.js';

for(const compact of [true,false])test('Room 201 open bowls, cup rims and clear tasting aisle, compact='+compact,()=>{
  const prior=globalThis.document,gradient={addColorStop(){}};
  const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  let room;
  try{
    room=makeSchoolRoom(W=>makeShowcase(W,upperLessons.find(d=>d.no===201)),compact);
    const meshes=room.scene.children.filter(o=>o.isMesh);
    assert.ok(meshes.length<=8);
    assert.ok(meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<13800);
    const maps=meshes.map(m=>m.material.map?.image).filter(Boolean);
    assert.ok(maps.some(t=>t.width===256&&t.height===160));
    const ray=(x,y,z,dy,dz)=>new Raycaster(new Vector3(x,y,z),new Vector3(0,dy,dz),0,.5)
      .intersectObjects(meshes,false)[0].point;
    // Front-facing shells must stop a horizontal ray on the near side.
    // A vertical ray should land below each rim, on the food or drink.
    const top=(x,z)=>ray(x,1.2,z,-1,0).y;
    // The round badges sample the free strip beside the fourth recipe.
    // Diagonal rays just beyond each disc must see the shaded board.
    for(const x of [-2.461,-1.595])for(const y of [2.092,1.671]){
      const hit=(dx,dy)=>new Raycaster(new Vector3(x+dx,y+dy,.4),new Vector3(0,0,-1))
        .intersectObjects(meshes,false)[0];
      const centre=hit(0,0);
      assert.ok(Math.abs(centre.uv.x*1024-996)<1);
      assert.ok(centre.object.material.map);
      assert.ok(!hit(.074,.074).object.material.map);
    }
    for(const side of [-1,1]){
      const z=side<0?3.38:6.102,x=side*2.029;
      assert.ok(ray(x,.88,z+.31,0,-1).z>z+.18);
      assert.ok(top(x+.229,z)-top(x,z)>.025);
      const cup=-side*1.819,v=z+.189;
      assert.ok(ray(cup,.85,v+.12,0,-1).z>v+.04);
      assert.ok(Math.abs(top(cup+.053,v)-top(cup,v)-.022)<.001);
    }
    const f=room.floors[0];
    for(let j=0;j<=60;j++)assert.ok(f.safe(-3+j*.1,4.72));
  }finally{
    room?.dispose();
    if(prior)globalThis.document=prior;else delete globalThis.document;
  }
});
