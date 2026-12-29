import assert from 'node:assert/strict';
import test from 'node:test';
import {Raycaster,Vector3,DoubleSide} from '../lib/three.module.min.js';
import {followCamera} from '../third-person.js';
import {makeSchoolRoom} from '../school-room.js';
import {schoolRooms} from '../school-tour.js';

function build(id,compact){
  const previous=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  try{return makeSchoolRoom(schoolRooms.find(r=>r[0]===id)[3],compact)}
  finally{if(previous)globalThis.document=previous;else delete globalThis.document}
}

for(const [id,x,z,dx,dz,sill] of [
  ['classroom',0,-7.64,0,-1,2.56],['dance',0,-6.91,1,0,2.51],['ca',0,-6.91,1,0,2.41]
])for(const compact of [true,false])test(id+' has a clear view and an uninterrupted stride in both directions, compact='+compact,()=>{
  const room=build(id,compact);
  try{
    const [floor]=room.floors;
    const meshes=room.scene.children.filter(m=>m.isMesh);
    for(const mesh of meshes)mesh.material.side=DoubleSide;
    const at=(u,v=0)=>new Vector3(x+dx*u-dz*v,1.53,z+dz*u+dx*v);
    for(const side of [-.16,0,.16]){
      const ray=new Raycaster(at(.91,side),new Vector3(dx,0,dz),0,3.78);
      assert.equal(ray.intersectObjects(meshes,false).length,0,'clear view beyond the sill');
    }
    // Check the solid wall on both sides as well as the gap itself.
    for(const side of [-.96,.96]){
      const p=at(sill,side);
      assert.equal(floor.safe(p.x,p.z),false);
      const ray=new Raycaster(at(sill-.6,side),new Vector3(dx,0,dz),0,1.2);
      assert.ok(ray.intersectObjects(meshes,false).length);
    }
    for(const aspect of [390/844,16/9])for(const sign of [1,-1]){
      const h=Math.atan2(sign*dx,-sign*dz),start=sign>0?0:5.17;
      const body={...at(start),y:0,dx:sign*dx*.11,dz:sign*dz*.11,h};
      const camera=followCamera(floor.clear);
      camera.reset(h);
      let previous;
      for(let i=1;i<=47;i++){
        floor.move(body,body.dx,body.dz);
        const expected=at(start+sign*i*.11);
        assert.ok(Math.hypot(body.x-expected.x,body.z-expected.z)<1e-5);
        const v=camera.follow(body,.05,.11,true,{y:0},aspect,1);
        assert.equal(v.fade,1);
        assert.ok(floor.clear(v.x,v.z));
        if(previous)assert.ok(Math.hypot(v.x-previous.x,v.z-previous.z)<.12,'camera jump at '+i);
        previous=v;
      }
      const distance=(previous.x-x)*dx+(previous.z-z)*dz;
      assert.ok((distance-sill)*sign>0,'camera also crosses the door');
    }
  }finally{room.dispose()}
});
