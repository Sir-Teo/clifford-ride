import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3,Raycaster} from '../lib/three.module.min.js';
import {gallerySlabs,stairwell} from '../school-stairs.js';
import {steps,lastFloor,classX,frontX} from '../international-plan.js';
import {makeSchoolRoom} from '../school-room.js';

function stairs(i,compact){
  const previous=globalThis.document;
  const g=new Proxy({},{get:()=>()=>{}});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  try{
    return makeSchoolRoom(W=>{
      W.mats.hallPanes=W.mats.glow.clone();
      gallerySlabs(W,classX-frontX-.16,i);
      if(i<lastFloor)stairwell(W,i);
    },compact);
  }finally{
    if(previous)globalThis.document=previous;else delete globalThis.document;
  }
}

for(const compact of [false,true])test('International stairs, tiles, wall returns and glass, compact='+compact,()=>{
  const {begin,end,rise,count}=steps,going=(end-begin)/count;
  for(let i=0;i<=lastFloor;i++){
    const room=stairs(i,compact);
    try{
      const meshes=room.scene.children.filter(m=>m.isMesh);
      const hit=(x,y,z,dx,dy,dz)=>new Raycaster(new Vector3(x,y,z),
        new Vector3(dx,dy,dz),0,1.8).intersectObjects(meshes,false)[0];
      const red=h=>h.object.geometry.attributes.color.getX(h.face.a);
      assert.ok(meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<4600);
      assert.equal(meshes.filter(m=>m.material.map).length,i===lastFloor?0:1);
      // Clear of the mullions, both south-facing windows meet the glass.
      for(const z of [21.74,24.98,26.86]){
        const pane=hit(.82,1.62,z,-1,0,0);
        assert.ok(pane.object.material.isMeshBasicMaterial);
        assert.ok(Math.abs(pane.point.x-.146)<.001);
      }
      if(i===lastFloor)continue;
      for(let j=0;j<count;j++){
        const y=rise*j/count,z=begin+j*going;
        const riser=h=>hit(.55,y+h,z-.083,0,0,1);
        assert.ok(red(riser(.027))>.65&&red(riser(.105))<.1,'two colours at riser '+j);
        const tread=(x,t)=>hit(x,y+.27,z+t,0,-1,0);
        assert.ok(red(tread(.96,.19))>red(tread(.96,.017)),'groove '+j);
        if(j===0||j===count-1)
          assert.ok(red(tread(.59,.113))>red(tread(.67,.113)),'striped tread '+j);
      }
      // A continuous rail clears the wall even at the high window.
      for(let j=0;j<=count;j++){
        const rail=hit(.78,.978+rise*j/count,begin+j*going,-1,0,0);
        assert.ok(rail.object.material.isMeshPhongMaterial);
        assert.ok(rail.point.x>.275&&rail.point.x<.32);
      }
    }finally{room.dispose()}
  }
});
