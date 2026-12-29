import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSchoolRoom} from '../school-room.js';
import {makeArena,arenaViews} from '../school-arena.js';
import {landings} from '../school-landings.js';
import {walkBy} from '../school-walk.js';
import {Vector3,Raycaster} from '../lib/three.module.min.js';

function build(compact){
  const previous=globalThis.document,gradient={addColorStop(){}};
  const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  try{return makeSchoolRoom(makeArena,compact)}
  finally{if(previous)globalThis.document=previous;else delete globalThis.document}
}

for(const compact of [true,false])test('Recreation Center photos and both courts share one walkable floor, compact='+compact,()=>{
  const {scene,floors:[floor],dispose}=build(compact);
  try{
    const meshes=scene.children.filter(o=>o.isMesh);
    const triangles=meshes.reduce((n,m)=>n+m.geometry.index.count/3,0);
    assert.ok(triangles<39000,triangles);
    assert.ok(meshes.length<=10);
    const images=new Set();
    for(const {material:m} of meshes)for(const t of [m.map,m.alphaMap])if(t)images.add(t.image);
    const pixels=[...images].reduce((n,i)=>n+i.width*i.height,0);
    assert.ok(pixels<(compact?530000:910000),pixels);

    const [x,z]=landings.arena;
    assert.equal(arenaViews.length,5);
    assert.equal(floor.y,0);
    // The bases occupy the outer lane. The visitor can cross both
    // baselines and stand beneath each transparent board.
    for(const side of [-1,1])for(const centre of [-8.5,10.5]){
      assert.ok(!floor.safe(side*15.7,centre));
      assert.ok(floor.safe(side*12.4,centre));
      const ray=new Raycaster(new Vector3(0,3.5,centre+.46),new Vector3(side,0,0),0,13);
      const glass=ray.intersectObjects(meshes,false).find(t=>t.object.material.isMeshPhongMaterial&&t.object.material.transparent);
      assert.ok(glass&&Math.abs(glass.distance-12.81)<.01);
    }
    assert.ok(!floor.safe(0,-18.2));
    assert.ok(!floor.safe(17.15,3.9));
    assert.ok(!floor.safe(-17.4,6));
    // Walk out and back from the actual mat. Traversing the centre of the
    // playing area also rules out gaps in the tiled boards and paint.
    const visitor={x,z};
    function go(a,b){
      const yaw=Math.atan2(a-visitor.x,visitor.z-b);
      let d=Math.hypot(a-visitor.x,b-visitor.z);
      while(d>1e-6){
        const dt=Math.min(.08,d/2.2);
        walkBy(floor,visitor,yaw,0,1,dt,2.2);
        d-=2.2*dt;
      }
      assert.ok(Math.hypot(visitor.x-a,visitor.z-b)<.01,[a,b,visitor.x,visitor.z].join());
    }
    for(const [a,,b] of arenaViews){
      go(0,0);go(a,b);go(0,0);go(x,z);
    }
  }finally{dispose()}
});
