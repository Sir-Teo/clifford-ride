import assert from 'node:assert/strict';
import test from 'node:test';
import {PerspectiveCamera,Raycaster,Vector3} from '../lib/three.module.min.js';
import {projectBike} from '../school-project-bike.js';
import {makeSchoolRoom} from '../school-room.js';
import {makeRobotics,roboticsViews} from '../school-robotics.js';

test('the bicycle fits the worktop and stays in view at the fifth existing stop',()=>{
  const room=makeSchoolRoom(W=>projectBike(W,-2.072,6.784),false);
  const [x,y,z,yaw,pitch,lens]=roboticsViews[4],r=Math.PI/180;
  const meshes=room.scene.children.filter(o=>o.isMesh);
  const p=new Vector3();
  try{
    assert.equal(meshes.length,3);
    for(const aspect of [390/844,1.75]){
      const cam=new PerspectiveCamera(Math.min(99,lens/Math.min(1,Math.sqrt(aspect))),aspect,.03,100);
      cam.position.set(x,y,z);cam.rotation.set(pitch*r,-yaw*r,0,'YXZ');cam.updateMatrixWorld();
      for(const m of meshes){
        const g=m.geometry.attributes.position;
        for(let i=0;i<g.count;i++){
          p.fromBufferAttribute(g,i);
          assert.ok(Math.abs(p.x+2.097)<.9&&Math.abs(p.z-7.022)<.9,'over green desktop');
          assert.ok(p.y>.758&&p.y<1.65);
          p.project(cam);
          assert.ok(Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))<1,'in frame at '+aspect);
        }
      }
    }
  }finally{room.dispose()}
});

for(const compact of [true,false])test('all four robotics stations retain the practice kits, compact='+compact,()=>{
  const old=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  let room;
  try{
    room=makeSchoolRoom(makeRobotics,compact);
    const meshes=room.scene.children.filter(o=>o.isMesh),floor=room.floors[0];
    const mats=meshes.find(o=>o.material.map?.image.height===416);
    assert.equal(mats.geometry.index.count,4*6);
    // The bottom left corner of the sensor sheet holds the cleats.
    // Each tread uses two flat runs and two four-facet curves.
    const sensor=meshes.find(o=>o.material.map?.image.width===256&&o.material.map.image.height===96);
    // The dark fitting and silver ends on both front rows should face
    // the aisle below the head, just proud of the blue chassis.
    for(const y of [.798,1.121])for(const x of [-.336,-.112,.112,.336]){
      const hit=new Raycaster(new Vector3(x,y,1.8),new Vector3(0,0,-1),0,.25)
        .intersectObjects(meshes,false)[0];
      assert.ok(hit?.object===sensor&&Math.abs(hit.point.z-1.576)<.0001);
      assert.ok(hit.uv.y<.15&&hit.uv.x>.5);
    }
    const {index,attributes:{uv}}=sensor.geometry;
    let flats=0,curves=0;
    for(let i=0;i<index.count;i+=3){
      const ids=[index.getX(i),index.getX(i+1),index.getX(i+2)];
      if(!ids.every(k=>uv.getY(k)<.32&&uv.getX(k)<.5))continue;
      const u=ids.map(k=>uv.getX(k)*256),span=Math.round(Math.max(...u)-Math.min(...u));
      if(span===121)flats++;
      else {assert.equal(span,22);curves++}
    }
    assert.equal(flats,22*2*2*2);
    assert.equal(curves,22*2*8*2);
    // Look into each chair bay from beside the sled frame. The two
    // shelves leave open space and the shallow drawers meet their base.
    for(const x of [-2.097,2.097])for(const z of [3.318,7.022]){
      const face=(u,y)=>new Raycaster(new Vector3(x+u,y,z+1),new Vector3(0,0,-1),0,.5)
        .intersectObjects(meshes,false)[0].point.z-z;
      for(const [y,d] of [[.139,.7475],[.44,.628],[.585,.816]])
        assert.ok(Math.abs(face(.31,y)-d)<.0001);
      for(const y of [.237,.474,.655])assert.ok(Math.abs(face(.705,y)-.932)<.0001);
      assert.ok(face(.705,.275)>.926&&face(.705,.361)<.905);
    }
    assert.ok(meshes.length<=12);
    // Includes the switches, sockets and other small wall fittings.
    assert.ok(meshes.reduce((n,o)=>n+o.geometry.index.count/3,0)<23970);
    for(let z=2.61;z<8.82;z+=.051)assert.ok(floor.safe(0,z));
    for(let x=-3.6;x<3.65;x+=.042)assert.ok(floor.safe(x,5.16));
    assert.ok(floor.safe(-.625,5.441));
    assert.equal(floor.safe(-2.072,6.784),false);
  }finally{room?.dispose();globalThis.document=old}
});
