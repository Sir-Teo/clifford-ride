import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {roomFloor,walkLevels} from '../school-walk.js';
import {makeStage,stageViews} from '../school-stage.js';

function concert(compact){
  const before=globalThis.document,gradient={addColorStop(){}};
  globalThis.document={createElement:()=>{
    const labels=[];
    const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,
      fillText:t=>labels.push(t)},{get:(o,k)=>o[k]??(()=>{})});
    return {getContext:()=>g,labels};
  }};
  try{return makeSchoolRoom(makeStage,compact,walkLevels('stage'))}
  finally{if(before)globalThis.document=before;else delete globalThis.document}
}

for(const compact of [true,false])test('spring concert backdrop, choir steps and approach, compact='+compact,()=>{
  const room=concert(compact);
  try{
    const meshes=room.scene.children.filter(o=>o.isMesh);
    const cloth=meshes.find(o=>o.material.map?.image.labels.includes('Spring Concert'));
    assert.ok(cloth);
    // The banner and all six painted risers share one image. Sample
    // just above the dark step below, looking from the performers' side.
    function hit(x,y,z){
      const ray=new Raycaster(new Vector3(x,y,4.2),new Vector3(0,0,-1));
      const h=ray.intersectObjects(meshes,false)[0];
      assert.ok(h?.object===cloth&&Math.abs(h.point.z-z)<.005,'obstructed at '+[x,y,z]);
      return h.uv.y;
    }
    assert.ok(hit(0,2.96,.049)>.8);
    for(const s of [-1,1])for(let j=0;j<3;j++){
      const v=hit(s*3.429,.247*j+.12,2.282-.666*j);
      assert.ok(v>.01&&v<.09,'riser samples the painted grass');
    }
    for(const [i,[x,,z]] of stageViews.slice(0,6).entries())
      assert.ok(room.floors[i?1:0].clear(x,z),'concert lens '+(i+1));
    // Sightline from the side entrance to the LCD in the 01:03 pan.
    // The monitor and chairs block feet without closing either aisle.
    const eye=new Vector3(8.28,1.1,9.22),lcd=new Vector3(6.913,.439,10.648);
    const desk=new Raycaster(eye,lcd.clone().sub(eye).normalize()).intersectObjects(meshes,false)[0];
    assert.ok(desk?.object.material.isMeshBasicMaterial&&desk.point.distanceTo(lcd)<.05);
    const audience=room.floors[0];
    assert.ok(!audience.safe(7.03,10.53)&&!audience.safe(5,10.3));
    for(let z=9.2;z<10.82;z+=.08)assert.ok(audience.safe(0,z));

    // Approach between the monitors, walk between the tissue flowers
    // and retrace the steps to the court corridor.
    const p={x:8.33,z:9.22,y:-.58},floor=roomFloor('stage',room.floors,p);
    const path=[[p.x,p.z],[3,9.22],[-2,9.22],[-7.08,9.22],[-7.08,6.3],[-3,6.3],[0,6.3],[0,.68]];
    for(const [x,z] of [...path,...path.slice().reverse()]){
      floor.move(p,x-p.x,z-p.z);
      assert.ok(Math.hypot(x-p.x,z-p.z)<.01,'concert aisle blocked heading to '+[x,z]);
      assert.ok(Math.abs(p.y-(z>9?-.58:0))<.001);
    }
    let triangles=0,bytes=0,pixels=0;
    for(const {geometry:g,material:m} of meshes){
      triangles+=g.index.count/3;
      for(const a of [g.index,...Object.values(g.attributes)])bytes+=a.array.byteLength;
      if(m.map)pixels+=m.map.image.width*m.map.image.height;
    }
    // The chair banks and equipment share the stage materials. Keep
    // the whole hall below the former stage alone (7,946, 440,508 B).
    assert.ok(meshes.length<=9&&triangles<7100&&bytes<350000,[meshes.length,triangles,bytes].join(' '));
    assert.ok(pixels<(compact?880000:1700000));
  }finally{room.dispose()}
});
