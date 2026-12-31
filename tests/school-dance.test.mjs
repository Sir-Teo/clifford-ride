import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeDance,makeStudio,mirrorEye} from '../school-dance.js';
import {makeSchoolRoom} from '../school-room.js';

test('the reflection stays registered to the glass across the floor and at the edge of the door',()=>{
  const eye=new PerspectiveCamera();
  // Express the camera and test objects in the shared foyer coordinates.
  const point=(x,y,z)=>new Vector3(2.67+z,y,-2.53-x);
  for(const viewer of [point(-4,1.8,3.5),point(1,1.46,12),point(4.35,1.4,.35)]){
    mirrorEye(eye,viewer);
    assert.equal(eye.position.z,viewer.z);
    assert.ok(Math.abs(eye.position.x+viewer.x-5.34)<1e-6);
    assert.ok(point(0,1,-.005).project(eye).z< -1);
    for(const obj of [point(-2.1,1.4,2.8),point(3,1.7,13),point(-5,2.9,16.4)]){
      // Intersect the ray to the reflected point with the glass. The
      // mirror panel uses right-to-left U and bottom-to-top V.
      const hit=viewer.clone().lerp(obj,(viewer.x-2.67)/(viewer.x+obj.x-5.34));
      const p=obj.clone().project(eye);
      assert.ok(Math.abs((1-p.x)/2-(3.11-hit.z)/8.9)<1e-6);
      assert.ok(Math.abs((1+p.y)/2-(hit.y-.124)/2.996)<1e-6);
      assert.ok(p.z> -1&&p.z<1);
      assert.ok(p.unproject(eye).distanceTo(obj)<1e-6);
    }
  }
});

function studio(compact,draw=makeDance){
  const before=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  try{return makeSchoolRoom(draw,compact)}
  finally{if(before)globalThis.document=before;else delete globalThis.document}
}

for(const compact of [true,false])test('Folded ties stay against both curtain edges, compact='+compact,()=>{
  const room=studio(compact,makeStudio);
  try{
    const meshes=room.scene.children.filter(m=>m.isMesh);
    assert.ok(meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<12400);
    // The centre seam is directly behind the barre. Check both sides
    // of each tie from the studio floor before the mirror pass.
    const depth=(x,y)=>new Raycaster(new Vector3(18.7,y,-2.53-x),new Vector3(1,0,0),0,.65)
      .intersectObjects(meshes,false)[0].point.x-2.67;
    for(const y of [1.26,1.56,1.86,2.17,2.68])for(const x of [-.024,.024]){
      assert.ok(depth(x,y)>16.27&&depth(x,y)<16.326);
      assert.ok(depth(x,y)<depth(x,y+.11));
    }
  }finally{room.dispose()}
});

for(const compact of [true,false])test('mirror draws only while visible, recovers and releases its target, compact='+compact,()=>{
  const {scene,dispose}=studio(compact);
  const main=new PerspectiveCamera(60,1.7,.02,60),saved={};
  let calls=0,current=saved,target,disposed=0;
  const glass=scene.children.find(m=>m.material?.map?.isRenderTargetTexture).material;
  const renderer={
    getRenderTarget:()=>current,
    setRenderTarget(t){current=t},
    render(room,camera){
      calls++;
      assert.ok(calls<=2);
      assert.equal(room,scene);
      assert.ok(Math.abs(camera.position.x+2.33)<1e-6);
      assert.equal(glass.visible,false);
      assert.equal(glass.map,current.texture);
      assert.equal(current.width,compact?768:1408);
      room.onBeforeRender(renderer,room,camera);
      if(!target){
        target=current;
        target.addEventListener('dispose',()=>disposed++);
        throw Error('interrupted render');
      }
      assert.equal(current,target);
    }
  };
  const render=()=>{main.updateMatrixWorld();scene.onBeforeRender(renderer,scene,main)};
  // A camera in the foyer looking at the back of the mirror must
  // never schedule a second render.
  main.position.set(0,1.5,-2.53);
  main.rotation.y=-Math.PI/2;
  render();
  assert.equal(calls,0);
  main.position.set(7.67,1.5,-2.53);
  render();
  assert.equal(calls,0);
  main.rotation.y=Math.PI/2;
  assert.throws(render,/interrupted render/);
  assert.equal(current,saved);
  assert.ok(glass.visible);
  render();
  assert.equal(calls,2);
  assert.equal(current,saved);
  assert.ok(glass.visible);
  dispose();
  assert.equal(disposed,1);
  assert.ok(!Object.hasOwn(scene,'onBeforeRender'));
});
