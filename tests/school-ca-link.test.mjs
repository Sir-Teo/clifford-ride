import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Raycaster} from '../lib/three.module.min.js';
import {followCamera} from '../third-person.js';
import {makeSchoolRoom} from '../school-room.js';
import {secondaryWing,wingViews} from '../school-ca-link.js';

function build(compact){
  const old=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  try{return makeSchoolRoom(secondaryWing,compact)}
  finally{if(old)globalThis.document=old;else delete globalThis.document}
}

for(const compact of [true,false])test('CA jamb, pupil stool and clear camera crossing, compact='+compact,()=>{
  const room=build(compact);
  try{
    // Recheck the filmed landscape view at 00:22. The first two rays hit
    // the door leaf and red frame. The third reaches the stool's edge.
    const [x,y,z,yaw,pitch,fov]=wingViews[7];
    const camera=new PerspectiveCamera(fov,852/480,.035,50);
    camera.position.set(x,y,z);
    camera.rotation.set(pitch*Math.PI/180,-yaw*Math.PI/180,0,'YXZ');
    camera.updateMatrixWorld();
    const ray=new Raycaster();
    function hit(u,v){
      ray.setFromCamera({x:u*2-1,y:1-v*2},camera);
      return ray.intersectObjects(room.scene.children,false)[0].point;
    }
    assert.ok(hit(.2,.49).x<2.32);
    assert.ok(Math.abs(hit(.425,.49).z+7.45)<.1);
    const seat=hit(.605,.48);
    assert.ok(Math.abs(seat.x-4.15)<.21&&Math.abs(seat.y-.442)<.04,seat.toArray().join());
    // The outlet is visible to the right in view 9. From the aisle a
    // look down behind the open door reaches the small rubber stop.
    const [u,h,v,a,b,lens]=wingViews[8];
    camera.position.set(u,h,v);camera.fov=lens;camera.updateProjectionMatrix();
    camera.rotation.set(b*Math.PI/180,-a*Math.PI/180,0,'YXZ');
    camera.updateMatrixWorld();
    const outlet=hit(.703,.8);
    assert.ok(Math.abs(outlet.x-2.282)<.004&&Math.abs(outlet.y-.32)<.02);
    camera.position.set(-.22,1.62,-7.788);
    camera.lookAt(1.322,.05,-7.778);camera.updateMatrixWorld();
    const stop=hit(.5,.5);
    assert.ok(Math.abs(stop.y-.052)<.004&&Math.abs(stop.x-1.322)<.012);
    const [floor]=room.floors;
    for(let i=0;i<=20;i++)assert.ok(floor.safe(.92,-7.26-i*.05));
    assert.ok(floor.safe(2.41,-6.91));
    assert.ok(!floor.safe(2.41,-7.35));
    assert.ok(!floor.clear(2.41,-7.45));
    for(const aspect of [375/812,16/9]){
      const follow=followCamera(floor.clear);
      const body={x:0,y:0,z:-6.91,h:Math.PI/2,dx:.11,dz:0};
      follow.reset(body.h);
      let previous;
      for(let i=0;i<49;i++){
        floor.move(body,.11,0);
        const view=follow.follow(body,.05,.11,true,{y:0},aspect,1);
        if(previous)assert.ok(Math.abs(previous.x-view.x)<.12,'camera jumped at '+view.x);
        assert.ok(floor.clear(view.x,view.z));
        previous=view;
      }
      assert.ok(previous.x>2.6,'camera follows the pupil into the classroom');
    }
  }finally{room.dispose()}
});
