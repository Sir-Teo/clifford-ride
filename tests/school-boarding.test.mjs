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
  // Includes the switches, sockets and other small wall fittings, and four pairs of slippers.
  assert.ok(meshes.length<=7&&triangles<8530&&vertices<9050);
  assert.ok(pixels<=(compact?1001000:1132000));
  const print=meshes.find(m=>m.material.map?.image.labels.length);
  assert.deepEqual(print.material.map.image.labels,['1','2','3','4','5','6']);
  assert.equal(print.geometry.index.count/6,6+12+6+2+1,'footboards, bedside and window cupboards, pictures and wall decal');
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
  assert.ok(ray(2.12,.482,2.154,-1,.438));
  assert.equal(ray(2.12,.482,2.101,-1,.438),0,'curved shoulder of the half-rail');

  // The standing unit stops a visitor before the centre wall. Both windows
  // have a metal divider and a narrower waist in each half of the grille.
  const walker={x:1.93,z:0};
  floor.move(walker,-4.51,0);
  assert.ok(walker.x< -2.12&&walker.x> -2.37);
  assert.ok(ray(-2,1.68,0,-1,.39));
  assert.equal(ray(-2,2.1,0,-1,.52),0);
  const glass=meshes.find(m=>m.material.map&&m.material.isMeshBasicMaterial);
  assert.equal(glass.geometry.index.count/6,2);
  for(const s of [-1,1]){
    const z=1.52*s;
    assert.ok(ray(-2.34,1.81,z,-1,.24));
    for(const d of [-1,1])assert.ok(ray(-2.34,1.65,z+.43*d+.096,-1,.295));
  }
  // Low then high cupboards under the right window only.
  assert.ok(ray(-2.34,.48,-.66,-1,.15));
  assert.equal(ray(-2.34,.75,-.66,-1,.15),0);
  assert.ok(ray(-2.34,.75,-1.55,-1,.15));
  // The gathered hem rests just above the .952 m cupboard top.
  // Its edge comes forward but stays behind the last bed.
  for(const z of [-2.49,-2.27]){
    assert.ok(ray(-2.34,.974,z,-1,.16));
    assert.equal(ray(-2.34,.974,z,-1,.076),0);
    assert.equal(ray(-2.34,.953,z,-1,.16),0);
  }

  // Read left to right from the aisle. Each tab uses a different
  // part of the same number sheet as the bed ends.
  for(const [i,z] of [-.462,-.858,-1.158,-1.7,-1.98,-2.522].entries()){
    const hit=new Raycaster(new Vector3(-2.34,i<2?.53:.85,z),new Vector3(-1,0,0),0,.15)
      .intersectObjects(meshes,false)[0];
    assert.ok(hit?.object===print&&Math.floor(hit.uv.x*8)===i,'window tab '+(i+1));
  }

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
  // Window mullions and standing unit in the 641 x 427 view, 2021.
  const [cx,cy,cz,heading,pitch,fov]=boardingViews[5],win=new PerspectiveCamera(fov,641/427,.035,30);
  win.position.set(cx,cy,cz);
  win.rotation.set(pitch*Math.PI/180,-heading*Math.PI/180,0,'YXZ');
  win.updateMatrixWorld();
  for(const [u,v,w,s,t] of [[-2.587,2.85,1.52,191,20],[-2.587,1.01,-1.52,449,190],
    [-2.38,1.937,0,317,105],[-2.38,0,0,317,293]]){
    const pt=new Vector3(u,v,w).project(win);
    assert.ok(Math.hypot((1+pt.x)*320.5-s,(1-pt.y)*213.5-t)<24,'window '+[s,t]);
  }
});
