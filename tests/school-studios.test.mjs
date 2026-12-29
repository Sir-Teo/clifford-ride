import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {makeArt,makeMaker,artViews,makerViews,studioExit} from '../school-studios.js';

for(const [id,draw,views] of [['art',makeArt,artViews],['maker',makeMaker,makerViews]])
for(const compact of [true,false])test(id+' studio doorway, table aisles and return bearings, compact='+compact,()=>{
  const saved=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  let room;
  try{
    room=makeSchoolRoom(draw,compact);
    const floor=room.floors[0],meshes=room.scene.children.filter(m=>m.isMesh);
    const hit=(y,z)=>new Raycaster(new Vector3(-5.61,y,z),new Vector3(1,0,0),0,.81)
      .intersectObjects(meshes,false).length;
    for(const y of [.058,1.58,2.35]){
      for(const z of [.70,1.46,2.22])assert.equal(hit(y,z),0);
      for(const z of [.68,2.24])assert.ok(hit(y,z));
    }
    assert.ok(hit(2.37,1.46));
    const p={x:-4.79,z:1.46};
    function walk(x,z){
      const n=Math.ceil(Math.hypot(x-p.x,z-p.z)/.1);
      for(let i=n;i>0;i--)floor.move(p,(x-p.x)/i,(z-p.z)/i);
      assert.ok(Math.hypot(p.x-x,p.z-z)<.001,'Blocked near '+[p.x,p.z]);
    }
    assert.ok(floor.safe(p.x,p.z));
    walk(3.57,1.46);walk(3.57,10.55);
    walk(0,10.55);walk(0,1.79);walk(-3.49,1.79);
    walk(-3.49,10.55);walk(-3.49,4.86);walk(3.57,4.86);
    assert.equal(studioExit(id,-4.79,1.46),undefined);
    for(const [u,,v] of views){
      let x=u,z=v;
      for(let i=0;i<460&&x> -4.79;i++){
        assert.ok(floor.safe(x,z),'Compass route blocked near '+[x,z]);
        const [a,b]=studioExit(id,x,z)??[-5.5,1.46],step=.057/Math.hypot(a-x,b-z);
        x+=(a-x)*step;z+=(b-z)*step;
      }
      assert.ok(x<=-4.79&&Math.abs(z-1.46)<.42,'Missed sill from '+[u,v]);
    }
    assert.equal(meshes.length,8);
    assert.ok(meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<(id==='art'?34000:25000));
  }finally{
    room?.dispose();
    if(saved)globalThis.document=saved;else delete globalThis.document;
  }
});
