import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {makeArt,artViews} from '../school-studios.js';
import {landings} from '../school-landings.js';

test('the art close-ups frame the paint trays and paired easels on desktop and phone',()=>{
  const r=Math.PI/180;
  assert.equal(artViews.length,7);
  for(const [index,targets] of [
    [5,[[4.711,.925,7.996],[4.711,.925,8.482],[4.741,1.26,8.42]]],
    [6,[[-4.11,1.3,5.958],[-4.11,1.3,7.508],[-4.93,2.91,6.375]]]
  ])for(const aspect of [1.75,390/844]){
    const [x,y,z,a,b,lens]=artViews[index];
    const camera=new PerspectiveCamera(Math.min(99,lens/Math.min(1,Math.sqrt(aspect))),aspect,.03,100);
    camera.position.set(x,y,z);camera.rotation.set(b*r,-a*r,0,'YXZ');camera.updateMatrixWorld();
    for(const target of targets){
      const p=new Vector3(...target).project(camera);
      assert.ok(Math.abs(p.x)<.95&&Math.abs(p.y)<.95&&Math.abs(p.z)<1,[index,aspect,target,p.toArray()]);
    }
  }
});

for(const compact of [true,false])test('art room sink recesses and walk from the door, compact='+compact,()=>{
  const old=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  let room;
  try{
    room=makeSchoolRoom(makeArt,compact);
    const meshes=room.scene.children.filter(o=>o.isMesh),floor=room.floors[0];
    assert.equal(meshes.length,8);
    assert.ok(meshes.reduce((sum,m)=>sum+m.geometry.index.count/3,0)<40000);
    const surface=(x,z)=>new Raycaster(new Vector3(x,1.5,z),new Vector3(0,-1,0),0,1.5)
      .intersectObjects(meshes,false)[0].point.y;
    for(const z of [3.116,8.598]){
      assert.ok(surface(4.54,z)<.6);
      assert.ok(surface(4.424,z)>.82);
      assert.ok(surface(4.933,z)>.82);
    }
    const [x,z]=landings.art,body={x,z};
    function walk(u,v){
      assert.ok(floor.move(body,u-body.x,v-body.z));
      assert.ok(Math.hypot(body.x-u,body.z-v)<.001,'clear path to '+[u,v]);
    }
    walk(x,2.09);walk(0,2.09);walk(0,7.81);
    const [e,,f]=artViews[6],[s,,t]=artViews[5];
    walk(e,f);walk(3.737,f);walk(3.737,t);walk(s,t);
    for(const [a,,b] of artViews)assert.ok(floor.safe(a,b));
    assert.equal(floor.safe(4.61,8.13),false);
    assert.equal(floor.safe(-4.13,5.958),false);
  }finally{room?.dispose();globalThis.document=old}
});
