import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3,DoubleSide} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {makeWell,makeCisLobby} from '../school-well.js';

function walk(floor,x,z,...steps){
  const p={x,z};
  assert.ok(floor.safe(x,z),'Unsafe start '+[x,z]);
  for(const [u,v] of steps){
    for(let i=Math.ceil(Math.hypot(u-p.x,v-p.z)/.12);i>0;i--)
      floor.move(p,(u-p.x)/i,(v-p.z)/i);
    assert.ok(Math.hypot(u-p.x,v-p.z)<.001,'Blocked at '+[p.x,p.z]+' towards '+[u,v]);
  }
}
for(const compact of [false,true])test('Open south gallery, fifth-floor doorway and lobby, compact='+compact,t=>{
  const before=globalThis.document,gradient={addColorStop(){}};
  globalThis.document={createElement:()=>({getContext:()=>new Proxy({
    createLinearGradient:()=>gradient,createRadialGradient:()=>gradient
  },{get:(o,k)=>o[k]??(()=>{})})})};
  t.after(()=>{if(before)globalThis.document=before;else delete globalThis.document});
  // Short approach tiles stand in for the adjoining building's floors.
  const court=makeSchoolRoom(W=>{
    makeWell(W,true);
    W.plane('plain',-8.4,0,0,1.26,8.6);
    W.plane('plain',-8.4,14.4,-13.22,1.26,1.72);
  },compact,[0,14.4]);
  const lobby=makeSchoolRoom(W=>{
    makeCisLobby(W);
    W.plane('plain',0,0,13.25,8.6,7.5);
  },compact);
  t.after(()=>{court.dispose();lobby.dispose()});
  const meshes=court.scene.children.filter(m=>m.isMesh);
  for(const m of meshes)m.material.side=DoubleSide;
  function hit(y,z,d){
    return new Raycaster(new Vector3(-7.81-d*.58,y,z),new Vector3(d,0,0),0,1.16).intersectObjects(meshes,false).length;
  }
  for(const d of [-1,1]){
    for(const y of [.14,1.1,1.61,2.352]){
      for(const z of [-4.297,-2.22,.933,1.777,4.297])assert.equal(hit(y,z,d),0);
      for(const z of [-14.077,-13.22,-12.363])assert.equal(hit(y+14.4,z,d),0);
    }
    for(const z of [-14.09,-12.34])assert.ok(hit(16,z,d));
    for(const z of [-4.32,4.32])assert.ok(hit(1.63,z,d));
    assert.ok(hit(14.4+2.38,-13.22,d));
  }
  // Both landings share the lobby atlas. The small outer pictures
  // end above the printed titles, outside the brushed-steel returns.
  for(const y of [0,14.4])for(const x of [-7.59,-3.904]){
    const ray=new Raycaster(new Vector3(x,y+1.62,-15.4),new Vector3(0,0,-1),0,.6);
    const [picture]=ray.intersectObjects(meshes,false);
    assert.ok(Math.abs(picture.point.z+15.929)<.001);
    assert.equal(picture.object.material.map.image.width,768);
    assert.ok(picture.uv.y>.36&&picture.uv.y<.6);
  }
  for(const pad of [-6.77,-4.66]){
    walk(court.floors[0],-8.6,0,[-5.75,0],[-5.75,-14.2],[pad,-14.2],[pad,-15.39]);
    walk(court.floors[1],-8.6,-13.22,[-5.75,-13.22],[pad,-13.22],[pad,-15.39]);
  }
  walk(court.floors[1],-5.75,-14.2,[-5.75,11.34],[0,11.34],[-5.75,11.34],[-5.75,-13.22],[-8.6,-13.22]);
  // The clipped crowns leave the walking line and a second lane
  // beside the lockers. Keep the umbrella, plants and seats solid.
  const gallery=court.floors[1];
  walk(gallery,-6.49,11.34,[-6.49,-12],[-5.75,-12],[-5.75,11.34]);
  for(const [x,z] of [[-7.236,-.121],[-4.762,2.638],[-4.762,-2.946],[-4.46,6.918],[-4.46,-7.39]])
    assert.ok(!gallery.safe(x,z),'fixture '+[x,z]);
  // The raised loops stand proud of both ends of each timber seat.
  for(const centre of [-7.39,6.918])for(const d of [-1,1]){
    const ray=new Raycaster(new Vector3(-4.46,14.9,centre+d*.74),new Vector3(0,0,d),0,.1);
    assert.ok(ray.intersectObjects(meshes,false).length);
  }
  walk(lobby.floors[0],0,16.53,[0,12.12],[0,14.55],[-3.76,14.55],[3.76,14.55]);
  for(const x of [-3.12,3.12])
    walk(lobby.floors[0],0,12.47,[x,12.47],[x,9.96],[x,12.47],[0,12.47]);
  assert.ok(!lobby.floors[0].safe(0,10.46));
  // Both seat arms show paired rails before the recessed upholstery.
  const seats=lobby.scene.children.filter(m=>m.isMesh);
  for(const x of [-3.772,3.772])for(const y of [.295,.588]){
    const ray=new Raycaster(new Vector3(x,y,13.68),new Vector3(0,0,-1),0,.047);
    assert.ok(ray.intersectObjects(seats,false).length);
  }
  const batches=[...meshes,...lobby.scene.children.filter(m=>m.isMesh)];
  assert.ok(batches.length<=16);
  assert.ok(batches.reduce((n,m)=>n+m.geometry.index.count/3,0)<26000);
});
