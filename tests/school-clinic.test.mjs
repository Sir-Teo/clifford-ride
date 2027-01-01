import assert from 'node:assert/strict';
import test from 'node:test';
import {DoubleSide,Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {clinicExit,clinicViews,makeClinic} from '../school-clinic.js';

function clinic(compact){
  const before=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  try{
    return makeSchoolRoom(W=>{
      makeClinic(W);
      // Continue across one metre of the adjoining passage.
      W.plane('plain',1.41,.009,5.9,1.7,1);
    },compact);
  }finally{if(before)globalThis.document=before;else delete globalThis.document}
}

for(const compact of [true,false])test('clinic threshold, sight lines and both bed aisles, compact='+compact,()=>{
  const room=clinic(compact);
  try{
    const [floor]=room.floors,meshes=room.scene.children.filter(o=>o.isMesh);
    for(const mesh of meshes)mesh.material.side=DoubleSide;
    const ray=(x,y,z,d)=>new Raycaster(new Vector3(x,y,z),new Vector3(0,0,d))
      .intersectObjects(meshes,false)[0]?.distance??Infinity;
    for(const d of [-1,1]){
      const z=5.466-.44*d;
      for(const x of [.57,1.41,2.25])for(const y of [.11,1.6,2.39])assert.ok(ray(x,y,z,d)>.85);
      for(const [x,y] of [[.52,1.6],[2.3,1.6],[1.41,2.46]])assert.ok(ray(x,y,z,d)<.46);
    }
    // Cabinet front seen from the gap between beds. Two breaks below
    // the shallow drawer, then a label on the left of the lower face.
    for(const [y,z] of [[.75,.684],[.694,.6625],[.6,.684],[.399,.6625],[.356,.685],[.3,.684]])
      assert.ok(Math.abs(1-ray(-1.25,y,1,-1)-z)<.0002,'cabinet at '+y);
    // Keep a raised footboard with an open gap above the low rail.
    for(const x of [-1.937,-.247]){
      assert.ok(ray(x-.31,.18,2.45,-1)<.2);
      assert.ok(ray(x-.31,.81,2.45,-1)>.5);
      assert.ok(ray(x,.81,2.45,-1)<.2);
      for(const end of [-1,1])for(const side of [-1,1]){
        const post=x+side*.49,z=1.255+end*1.124;
        const front=(offset,h)=>.1-ray(post-side*offset,h,z,-end);
        assert.ok(Math.abs(front(0,.005)-.022)<.0001,'rubber foot at floor level');
        assert.ok(Math.abs(front(.036,.813)-.012)<.0001,'narrow end of clamp');
        assert.ok(front(.036,.833)<0&&front(.054,.833)>.011,'grip widens towards mattress');
      }
    }
    for(let z=2.62;z<5.99;z+=.02){
      assert.ok(floor.safe(1.41,z),'walking at '+z);
      for(const x of [1.05,1.77])assert.ok(floor.safe(x,z,true),'camera at '+[x,z]);
    }
    const p={x:1.41,z:5.89};
    const route=[[1.41,5.89],[1.41,4.34],[1,2.69],[1,.71],[1,3.92],[-1.14,3.92],[-1.14,1.35]];
    for(const [x,z] of [...route,...route.slice().reverse()]){
      floor.move(p,x-p.x,z-p.z);
      assert.ok(Math.hypot(p.x-x,p.z-z)<.001,'blocked at '+[p.x,p.z]);
    }
    assert.equal(clinicViews.length,5);
    for(const [x,,z] of clinicViews){
      assert.ok(floor.safe(x,z,true));
      assert.ok(floor.start(x,z));
    }
    // Follow the bearing from every reachable cell, including beside
    // the chair wheels and the pockets to either side of the frame.
    const safe=(x,z)=>z>4.97&&Math.abs(x-1.41)<.97?Math.abs(x-1.41)<.54:floor.safe(x,z);
    for(let i=0;i<91;i++)for(let j=0;j<88;j++){
      let x=-2.838+(i+.5)/16,z=-.132+(j+.5)/16;
      if(!safe(x,z))continue;
      for(let k=0;k<200&&z<5.61;k++){
        const [u,v]=clinicExit(x,z)??[1.41,5.74],a=Math.atan2(u-x,z-v);
        x+=.056*Math.sin(a);z-=.056*Math.cos(a);
        if(!safe(x,z))assert.fail('exit route blocked at '+[x,z]);
      }
      assert.ok(z>=5.61&&Math.abs(x-1.41)<.54,'wrong bearing at '+[x,z]);
    }
    let pixels=0,triangles=0,vertices=0;
    for(const m of meshes){
      const img=m.material.map?.image;
      if(img)pixels+=img.width*img.height;
      triangles+=m.geometry.index.count/3;
      vertices+=m.geometry.attributes.position.count;
    }
    assert.ok(meshes.length<=7&&pixels<=622592);
    // Includes the eye chart, first-aid cabinet and switch.
    // Their flat faces share no vertices.
    assert.ok(triangles<=(compact?8404:10292)&&vertices<=(compact?11024:13290));
  }finally{room.dispose()}
});
