import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Scene,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {makeStacks,stackViews} from '../school-stacks.js';
import {compass} from '../school-inside.js';
import {teachingWalk} from '../school-teaching-walk.js';
import {upperX,upperZ} from '../upper-entry.js';

function withCanvas(fn){
  const doc=globalThis.document,gradient={addColorStop(){}};
  const context=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>context})};
  try{fn()}finally{if(doc)globalThis.document=doc;else delete globalThis.document}
}

for(const compact of [true,false])test('Upper Elementary library threshold and all three shelf aisles, compact='+compact,()=>withCanvas(()=>{
  let room;
  try{
    room=makeSchoolRoom(makeStacks,compact);
    const floor=room.floors[0],meshes=room.scene.children.filter(m=>m.isMesh);
    const sight=(y,z)=>new Raycaster(new Vector3(-6,y,z),new Vector3(1,0,0),0,.86)
      .intersectObjects(meshes,false);
    // Independently check the skirting, jambs and lintel. The hallway
    // bridges the floor margin and shares this 1.76 m opening.
    for(const y of [.052,1.56,2.45]){
      for(const z of [2.69,3.56,4.43])assert.equal(sight(y,z).length,0);
      for(const z of [2.67,4.45])assert.ok(sight(y,z).length);
    }
    assert.ok(sight(2.47,3.56).length);
    const p={x:-5.1,z:3.56};
    function to(x,z){
      const n=Math.ceil(Math.hypot(x-p.x,z-p.z)/.1);
      for(let i=n;i>0;i--)floor.move(p,(x-p.x)/i,(z-p.z)/i);
      assert.ok(Math.hypot(x-p.x,z-p.z)<.001,'Walk blocked at '+[p.x,p.z]);
    }
    assert.ok(floor.safe(p.x,p.z));
    to(4.65,3.56);
    to(4.65,5.73);to(-.57,5.73);
    to(-.57,8.14);to(4.65,8.14);
    to(4.65,.91);to(-.57,.91);
    to(-.57,3.56);to(-5.1,3.56);
    for(const z of [2.47,4.72,6.99])assert.ok(!floor.safe(.79,z));
    for(const [x,,z] of stackViews)assert.ok(floor.safe(x,z));
    const image=(w,h)=>meshes.find(m=>m.material.map?.image.width===w&&m.material.map.image.height===h);
    const size=compact?256:512,inventory=image(size,size);
    const book=new Raycaster(new Vector3(-3.38,1.3,2.35),new Vector3(0,-1,0)).intersectObjects(meshes,false)[0];
    assert.ok(book.object===inventory&&book.uv.y<.25);
    assert.ok(image(768,256).geometry.index.count>3000*6);
    assert.ok(meshes.length<=9&&meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<32000);
  }finally{room?.dispose()}
}));

for(const compact of [true,false])test('Follow the library compass through the hall and out to the lawn, compact='+compact,()=>withCanvas(()=>{
  const wing=teachingWalk(new Scene(),()=>0,compact,1);
  let turn;
  const g=new Proxy({rotate:a=>turn=a},{get:(o,k)=>o[k]??(()=>{})});
  try{
    for(const [i,[x,,z,h]] of wing.branches.stacks.entries()){
      const p={x,z,h:h*Math.PI/180,dx:0,dz:0},visited=new Set();
      for(let step=0;step<600;step++){
        wing.update(p.x,p.z,1.6,0,0);
        const room=wing.location(p);
        if(!room)break;
        visited.add(room.reading?'hall':room.id);
        if(!step){
          const [u,,v,a]=stackViews[i],b=room.body;
          assert.ok(Math.hypot(b.x-u,b.z-v,b.h-a*Math.PI/180)<1e-8);
        }
        // Apply the displayed relative bearing in world axes, including
        // the quarter turn between library and corridor coordinates.
        compass(g,room,false);
        p.h+=turn;
        p.dx=.056*Math.sin(p.h);p.dz=-.056*Math.cos(p.h);
        p.x+=p.dx;p.z+=p.dz;
        assert.ok(wing.pass(p.x,p.z),'View '+(i+1)+' blocked at '+[p.x,p.z]);
      }
      assert.deepEqual([...visited],['stacks','hall','upper']);
      assert.ok(Math.abs(p.x-upperX)<.63&&p.z>upperZ);
    }
  }finally{wing.update(0,0)}
}));
