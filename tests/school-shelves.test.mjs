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
    // The wide reading-area headers and the small aisle cards share a
    // single sheet. Check the surface visible from the carpet.
    const cards=meshes.find(m=>m.material.map?.image.width===512&&m.material.map.image.height===96);
    assert.equal(cards.geometry.index.count,17*6);
    for(let i=0;i<4;i++){
      const x=-3.08+i*1.97;
      const aim=dx=>new Raycaster(new Vector3(x+dx,2.01,6.5),new Vector3(0,0,1))
        .intersectObjects(meshes,false)[0];
      const label=aim(0);
      assert.equal(label.object,cards);
      assert.equal(Math.floor(label.uv.x*4),i);
      assert.ok(label.uv.y<.29);
      for(const dx of [-.72,.72]){
        const frame=aim(dx);
        assert.notEqual(frame.object,cards);
        assert.ok(frame.distance>label.distance&&frame.distance-label.distance<.01);
      }
    }
    // At the red landscape end, a second card hangs below the books.
    // The upper strip must clear even the projecting edge of the cap.
    for(const y of [1.484,1.112]){
      const hit=new Raycaster(new Vector3(-3.92,y,2.139),new Vector3(1,0,0))
        .intersectObjects(meshes,false)[0];
      assert.equal(hit.object,cards);
      assert.equal(Math.floor(hit.uv.x*4),2);
    }
    // The four readers sit on the rug or tabletop. The stripe at
    // the gutter and the text lie on the same inclined sheet.
    for(const [x,z,y] of [[-.35,6.19,.01],[1.3,5.58,.01],[-5.12,6.561,.743],[5.12,6.561,.743]]){
      for(const s of [-1,1]){
        const page=(u,v)=>new Raycaster(new Vector3(x+s*u,y+.09,z+v),new Vector3(0,-1,0),0,.09)
          .intersectObjects(meshes,false)[0].point.y;
        assert.ok(Math.abs(page(.1,.011)-y-.0382)<.0001);
        assert.ok(Math.abs(page(.1,.011)-page(.012,.011)-.088*Math.tan(.12))<.0001);
        assert.ok(page(.1,.011)>page(.1,.017)+.0005);
      }
    }
    assert.equal(meshes.length,9);
    assert.ok(meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<=34530);
    // The punched blue bookend in views 1 and 2 has an opening through
    // to the pink book's jacket, above the projecting foot.
    const stop=(x,y)=>new Raycaster(new Vector3(x,y,2.72),new Vector3(0,0,-1))
      .intersectObjects(meshes,false)[0].distance;
    const slot=stop(4.75,1.19);
    assert.ok(slot>stop(4.675,1.19)+.007&&slot>stop(4.75,1.29)+.007);
    assert.ok(slot>stop(4.75,1.134)+.06);
    // At two heights across the close-up the two spines lean together
    // while preserving their order, with no overlap at the red edge.
    for(const h of [.04,.19]){
      for(const [z,title] of [[1.318,1],[1.358,10]]){
        const eye=new Vector3(2.1,1.132+h,z-.17*h);
        const hit=new Raycaster(eye,new Vector3(1,0,0)).intersectObjects(meshes,false)[0];
        assert.equal(hit.object,bindings);
        assert.equal(Math.floor(hit.uv.x*16),title);
      }
    }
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
