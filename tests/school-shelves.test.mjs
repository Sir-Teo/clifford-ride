import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from '../lib/three.module.min.js';
import {frontX,frontZ,studioDoors} from '../international-plan.js';
import {landings} from '../school-landings.js';
import {roomFilms} from '../school-film-links.js';
import {compass} from '../school-inside.js';
import {makeSchoolRoom} from '../school-room.js';
import {makeShelves,shelfViews} from '../school-shelves.js';

for(const compact of [true,false])test('International library sweep, book detail and clear aisles, compact='+compact,()=>{
  const doc=globalThis.document,gradient={addColorStop(){}};
  globalThis.document={createElement:()=>{
    const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
      {get:(o,k)=>o[k]??(()=>{})});
    return {getContext:()=>g};
  }};
  let room;
  try{
    room=makeSchoolRoom(makeShelves,compact);
    const meshes=room.scene.children.filter(m=>m.isMesh);
    const material=w=>meshes.find(m=>m.material.map?.image.width===w);
    const pictures=material(1600);
    assert.equal(pictures.geometry.index.count,5*6);
    const bindings=meshes.find(m=>m.material.map?.image.width===1024&&m.material.map.image.height===384);
    assert.ok(bindings.geometry.index.count>3000*6);
    assert.equal(shelfViews.length,7);
    assert.deepEqual(Object.values(roomFilms.shelves).map(v=>v[1]),[203,203,204,204,205,730]);
    const door=studioDoors.find(d=>d.id==='shelves');
    assert.deepEqual([door.x,door.z,door.h,door.storey],[frontX+7.25,frontZ-14.37,0,4]);
    const [x,z]=landings.shelves,p={x,z},floor=room.floors[0];
    const bearing=(u,v)=>{
      let angle;
      const g=new Proxy({rotate:a=>angle=a},{get:(o,k)=>o[k]??(()=>{})});
      compass(g,{id:'shelves',body:{x:u,y:0,z:v,h:0},exit:{x,z}},false);
      return angle;
    };
    assert.equal(bearing(0,.53),Math.PI);
    assert.equal(bearing(0,6.93),0);
    assert.equal(bearing(0,z),-Math.PI/2);
    function to(u,v){
      const n=Math.ceil(Math.hypot(p.x-u,p.z-v)/.1);
      for(let i=n;i>0;i--)floor.move(p,(u-p.x)/i,(v-p.z)/i);
      assert.ok(Math.hypot(p.x-u,p.z-v)<.01,'Walk blocked at '+[p.x,p.z]);
    }
    to(x,3.66);
    for(const aisle of [-3.92,-1.96,0,1.96,3.92]){
      to(aisle,3.66);to(aisle,.53);to(aisle,3.66);
      assert.equal(floor.safe(aisle+.98,1.45),false);
    }
    to(0,3.66);to(0,6.93);to(0,3.66);to(x,3.66);to(x,z);
    for(const [i,[u,y,v,a,b]] of shelfViews.entries()){
      assert.ok(floor.safe(u,v));
      if(i===6)break;
      const eye=new Vector3(u,y,v);
      // Art hangs above the horizon. Test a ray about one sixth of a frame above centre.
      const target=new Vector3(Math.sin(a*Math.PI/180),Math.tan(b*Math.PI/180)+(i<5?.15:0),-Math.cos(a*Math.PI/180));
      const hit=new Raycaster(eye,target.normalize()).intersectObjects(meshes,false)[0];
      assert.ok(hit.object===(i===5?bindings:pictures),'Reference target at shot '+(i+1));
      if(i<5)assert.equal(Math.floor(hit.uv.x*5),[4,4,3,2,0][i]);
    }
  }finally{
    room?.dispose();
    if(doc)globalThis.document=doc;else delete globalThis.document;
  }
});
