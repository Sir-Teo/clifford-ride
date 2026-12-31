import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {makeCA,caViews} from '../school-ca.js';
import {walkingStart} from '../school-walk.js';

function build(compact){
  const before=globalThis.document,gradient={addColorStop(){}};
  globalThis.document={createElement(){
    const text=[];
    const g=new Proxy({fillText:v=>text.push(v),createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
      {get:(o,k)=>o[k]??(()=>{})});
    return {getContext:()=>g,text};
  }};
  try{return makeSchoolRoom(makeCA,compact)}
  finally{if(before)globalThis.document=before;else delete globalThis.document}
}

for(const compact of [true,false])test('CA study views and routes from the teal door, compact='+compact,()=>{
  const {scene,floors,dispose}=build(compact);
  try{
    const meshes=scene.children.filter(m=>m.isMesh);
    assert.ok(meshes.length<=10&&meshes.reduce((s,o)=>s+o.geometry.index.count/3,0)<18000);
    // Look along the counter from the aisle. The blue box must clear
    // the folds at x=-4.42 and stay behind the counter edge at -4.1185.
    const ray=new Raycaster(new Vector3(-3.95,1,7.636),new Vector3(-1,0,0));
    const hit=y=>{
      ray.ray.origin.y=y;
      return ray.intersectObjects(meshes,false)[0].point.x;
    };
    const lid=hit(1.08),base=hit(1);
    assert.ok(lid< -4.1185&&lid>base&&base> -4.42);
    ray.ray.origin.z=7.2;
    assert.ok(Math.abs(hit(.52)+4.121)<.001,'flush cupboard door');
    const has=t=>meshes.find(m=>m.material.map?.image.text.includes(t));
    const cards=has('Berkeley'),lesson=has('Rates of change');
    assert.ok(cards&&lesson&&cards!==lesson&&has('IELTS')===cards);
    const cam=new PerspectiveCamera(52,852/480,.035,50);
    function at(i,x,y){
      const [u,v,w,a,b,f]=caViews[i];
      cam.fov=f;cam.position.set(u,v,w);cam.rotation.set(b*Math.PI/180,-a*Math.PI/180,0,'YXZ');
      cam.updateProjectionMatrix();cam.updateMatrixWorld();
      const ray=new Raycaster();
      ray.setFromCamera({x:x/426-1,y:1-y/240},cam);
      return ray.intersectObjects(meshes,false)[0];
    }
    // The two adjacent boards, the close-up, and three original study pages.
    assert.equal(at(0,154,211).object,cards);
    assert.equal(at(0,364,248).object,cards);
    assert.equal(at(2,445,182).object,cards);
    for(const sample of [[3,410,160],[4,313,239],[5,501,251],[6,422,246]])
      assert.equal(at(...sample).object,lesson,sample.join());
    // At 00:29 the page bends down past the left edge of the laptop
    // desk, leaving the plug visible on the step beyond.
    const curl=at(3,93,407),plug=at(3,70,348).point;
    assert.equal(curl.object,lesson);
    assert.ok(curl.point.x<.49&&curl.point.y<.741&&curl.face.normal.x<-.6);
    assert.ok(Math.abs(plug.z-.838)<.01&&plug.y<.09);
    // Shoot over the curved workbook to the next desk at 00:31.
    const bottle=at(4,309,62).point,keys=at(4,390,81);
    assert.ok(bottle.y>.8&&Math.abs(bottle.x+1.195)<.035);
    assert.equal(keys.object,lesson);
    assert.ok(Math.abs(keys.point.z-2.5)<.05&&keys.point.y>.77);
    // Some close-ups lean over the tabletop. Walk mode needs a free spot
    // in the same aisle and a continuous route to the single entry.
    const f=floors[0],todo=caViews.map(v=>walkingStart(floors,v));
    assert.equal(todo.length,7);
    for(const [i,t] of todo.entries()){
      assert.ok(f.safe(t.x,t.z));
      assert.ok(Math.hypot(t.x-caViews[i][0],t.z-caViews[i][2])<.51);
    }
    const seen=new Set(),q=[[0,0]];
    for(const [i,j] of q){
      const x=3.89+i/16,z=1.44+j/16;
      for(let k=todo.length-1;k>=0;k--)if(Math.hypot(x-todo[k].x,z-todo[k].z)<.09)todo.splice(k,1);
      if(!todo.length)break;
      for(const [u,v] of [[i-1,j],[i+1,j],[i,j-1],[i,j+1]]){
        const key=u+512*v;
        if(seen.has(key))continue;
        seen.add(key);
        if(f.safe(3.89+u/16,1.44+v/16))q.push([u,v]);
      }
    }
    assert.equal(todo.length,0);
  }finally{dispose()}
});
