import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {trophyLounge,trophyViews} from '../school-trophy.js';

// Build just the lounge at its local scale. The clock and daylight panes
// normally borrow their materials from the weight room.
function lounge(compact){
  const before=globalThis.document,gradient={addColorStop(){}};
  globalThis.document={createElement:()=>{
    const labels=[];
    const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,
      fillText:text=>labels.push(text)},{get:(o,k)=>o[k]??(()=>{})});
    return {labels,getContext:()=>g};
  }};
  try{
    return makeSchoolRoom(W=>{
      for(const id of ['clock','day'])W.mats[id]=W.mats.glow.clone();
      trophyLounge(W,(...args)=>W.box('plain',...args));
    },compact);
  }finally{
    if(before)globalThis.document=before;else delete globalThis.document;
  }
}

for(const compact of [true,false])test('two flip scorers, wall notes and the clear lounge loop, compact='+compact,()=>{
  const room=lounge(compact);
  try{
    const meshes=room.scene.children.filter(m=>m.isMesh),floor=room.floors[0];
    const cards=meshes.find(m=>m.material.map?.image.labels.includes('Ultimate Frisbee'));
    assert.ok(cards);
    const {labels}=cards.material.map.image;
    for(const t of ['PRC','GISSA','Cougars','EXIT','Merry'])assert.ok(labels.includes(t));
    const [x,y,z,,,fov]=trophyViews[0];
    const cam=new PerspectiveCamera(fov,852/480,.035,20);
    cam.position.set(x,y,z);cam.updateMatrixWorld();
    // The 09:18 frame reveals the zero in the cupboard and all four
    // cards above the microwave. Each must be visible from the sofa.
    const ray=new Raycaster();
    for(const [u,h,v,i,j] of [[6.979,1.514,-3.817,253,240],[9.337,1.257,-3.785,523,267],
      [9.923,1.844,-4.263,576,206],[9.858,2.616,-4.26,569,114]]){
      const point=new Vector3(u,h,v).project(cam);
      assert.ok(Math.hypot((point.x+1)*426-i,(1-point.y)*240-j)<15,[u,h,v]);
      ray.setFromCamera(point,cam);
      const hit=ray.intersectObjects(meshes,false)[0];
      assert.equal(hit.object,cards);
      assert.ok(Math.abs(hit.point.z-v)<.002);
    }
    for(const [u,,v] of trophyViews)assert.ok(floor.safe(u,v));
    for(let v=-2.36;v<=3.17;v+=.08)
      for(const u of [6.745,10.317])assert.ok(floor.safe(u,v),[u,v]);
    for(let u=6.745;u<=10.317;u+=.08)
      for(const v of [-2.36,2.93])assert.ok(floor.safe(u,v),[u,v]);
    const tris=meshes.reduce((n,m)=>n+m.geometry.index.count/3,0);
    const pixels=meshes.reduce((n,m)=>{
      const img=m.material.map?.image;
      return n+(img?img.width*img.height:0);
    },0);
    assert.ok(meshes.length<=8&&tris<(compact?18000:19500));
    assert.ok(pixels<=(compact?654080:1088000));
  }finally{room.dispose()}
});
