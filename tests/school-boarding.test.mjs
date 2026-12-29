import test from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,PerspectiveCamera,Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {boardingViews,makeBoarding} from '../school-boarding.js';

for(const compact of [true,false])test('Six beds, east sill and west dormitory sightlines, compact='+compact,t=>{
  const prev=globalThis.document,gradient={addColorStop(){}};
  globalThis.document={createElement:()=>{
    const labels=[],g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,
      fillText:s=>labels.push(s)},{get:(o,k)=>o[k]??(()=>{})});
    return {labels,getContext:()=>g};
  }};
  t.after(()=>{if(prev)globalThis.document=prev;else delete globalThis.document});
  const room=makeSchoolRoom(makeBoarding,compact),floor=room.floors[0];
  t.after(()=>room.dispose());
  const meshes=room.scene.children.filter(m=>m.isMesh);
  let triangles=0,pixels=0,vertices=0;
  for(const {geometry,material} of meshes){
    material.side=DoubleSide;
    triangles+=geometry.index.count/3;
    vertices+=geometry.attributes.position.count;
    assert.ok(geometry.attributes.position.array.every(Number.isFinite));
    const sheet=material.map?.image;
    if(sheet)pixels+=sheet.width*sheet.height;
  }
  assert.ok(meshes.length<=7&&triangles<10000&&vertices<10000);
  assert.ok(pixels<=(compact?1020000:1150000));
  const print=meshes.find(m=>m.material.map?.image.labels.length);
  assert.deepEqual(print.material.map.image.labels,['1','2','3','4','5','6']);
  assert.equal(print.geometry.index.count/6,6+12+2,'footboards, paired cupboards and two pictures');
  const ray=(x,y,z,dir,distance)=>new Raycaster(new Vector3(x,y,z),new Vector3(dir,0,0),0,distance)
    .intersectObjects(meshes,false).length;
  for(const s of [-1,1]){
    // The straight liner must stay behind both ends of the tapered
    // exterior. Otherwise it covers the tile by the garden-facing door.
    const outside=2.84+.4*s*2.94/69;
    assert.equal(ray(3.2,1.62,s*2.94,-1,3.2-outside),0);
    assert.ok(ray(3.2,1.62,s*2.94,-1,.54));
    // Both jambs, the bottom trim and the lintel must clear the opening.
    const x=2.74-.61*s;
    for(const z of [-.774,0,.774])for(const y of [.006,.05,.81,1.62,2.349])
      assert.equal(ray(x,y,z,s,1.22),0,'sill '+[s,y,z]);
    assert.ok(ray(x,1.62,s*.78,s,1.22));
    assert.ok(ray(x,2.351,0,s,1.22));
    for(let u=-2.12;u<2.5;u+=.026){
      assert.ok(floor.safe(u,0),'centre aisle '+u);
      assert.ok(floor.clear(u,s*.36),'shoulder camera '+u);
    }
    for(const x of [-1.14,.46,2.14]){
      const b={x,z:0};
      floor.move(b,0,s*2.1);
      assert.ok(Math.abs(b.z-s*2.1)<.01);
      floor.move(b,0,-s*2.1);
      assert.ok(Math.abs(b.z)<.01);
    }
    for(const x of [-1.94,-.34,1.26])assert.ok(!floor.safe(x,s*1.5));
  }
  assert.ok(ray(2.12,.458,2.25,-1,.438),'raised half-rail on reverse row');
  assert.equal(ray(2.12,.458,-2.25,-1,.438),0,'low rail in first photo');

  // Four bearings from the uncropped 1080 x 810 image. The posters
  // should stay above the two bed heads as the camera is adjusted.
  const [x,y,z,h,p,f]=boardingViews[0],cam=new PerspectiveCamera(f,4/3,.035,30);
  cam.position.set(x,y,z);
  cam.rotation.set(p*Math.PI/180,-h*Math.PI/180,0,'YXZ');
  cam.updateMatrixWorld();
  for(const [u,v,w,s,t] of [[.747,.756,-2.99,626,451],[-.853,.756,-2.99,250,441],
    [.78,1.932,-3.041,643,156],[-1.31,1.932,-3.041,173,167]]){
    const pt=new Vector3(u,v,w).project(cam);
    assert.ok(Math.hypot((1+pt.x)*540-s,(1-pt.y)*405-t)<28,'reference '+[s,t]);
  }
});
