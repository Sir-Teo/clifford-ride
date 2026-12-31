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
    const court=meshes.filter(m=>m.material.name!=='chairs').reduce((n,m)=>n+m.geometry.index.count/3,0);
    assert.ok(court<22800,court);
    assert.ok(meshes.length<=9);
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
    // The six washes and blue corner signs must use the same scored
    // sheet as the board, with their UVs outside its printed digits.
    const first=(x,y,z,dx,dy,dz)=>new Raycaster(new Vector3(x,y,z),new Vector3(dx,dy,dz),0,5)
      .intersectObjects(meshes,false)[0];
    // The sloped shoulders meet the high centre of each back. Sample
    // a four-seat blue stack and a lone white chair from the side aisle.
    for(const [z,h] of [[3.94,1.066],[-11.38,.844]]){
      const crown=d=>1.5-first(17.31,1.5,z+d,0,-1,0).distance;
      assert.ok(Math.abs(crown(0)-h)<.002);
      for(const s of [-1,1])assert.ok(Math.abs(crown(s*.16)-(h-.039))<.002);
      assert.ok(floor.safe(15.45,z)&&!floor.safe(17.1,z));
    }
    const board=first(0,5.4,18.2,0,0,1);
    assert.equal(board.object.material.map.image.width,384);
    assert.ok(board.uv.y>.25);
    assert.ok(!floor.safe(.88,21.46));
    for(const s of [-1,1]){
      for(const x of [2.91,8.73,14.55]){
        const lamp=first(s*x,7.92,18.2,0,0,1);
        assert.equal(lamp.object,board.object);
        assert.ok(lamp.uv.y<.25&&lamp.uv.x>.35&&lamp.uv.x<.67);
      }
      const notice=first(s*14.85,1.7,18.2,0,0,1);
      assert.equal(notice.object,board.object);
      assert.ok(notice.uv.y<.25&&notice.uv.x>.71);
      assert.ok(!floor.safe(s*13.59,21.54));
      assert.ok(floor.safe(s*5.25,21.46));
      // Both rows of speakers lean inward above head height.
      const grille=y=>first(s*15.5,y,6,s,0,0).distance;
      assert.ok(Math.abs(grille(3.57)-1.66)<.025);
      assert.ok(grille(3.82)<grille(3.57)-.04);
    }
    const corner=first(-16,6,20.33,-1,0,0);
    assert.ok(Math.abs(corner.distance-1.925)<.01);
    assert.equal(corner.object,first(-16,6,6,-1,0,0).object);
    assert.ok(Math.abs(first(-16,7.55,6,-1,0,0).distance-1.614)<.01);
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
