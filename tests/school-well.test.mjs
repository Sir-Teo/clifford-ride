import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene,Group,Raycaster,Vector3} from '../lib/three.module.min.js';
import {schoolInside} from '../school-inside.js';
import {doorFor} from '../school-entries.js';
import {roomFilms} from '../school-film-links.js';
import {wellViews} from '../school-well.js';

for(const compact of [true,false])test('International lightwell, lift round trip and balcony clearance, compact='+compact,()=>{
  const doc=globalThis.document,gradient={addColorStop(){}};
  globalThis.document={createElement:()=>{
    const labels=[];
    const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,
      fillText:t=>labels.push(t)},{get:(o,k)=>o[k]??(()=>{})});
    return {getContext:()=>g,labels};
  }};
  const outside=new Scene(),avatar={root:new Group()},walk=schoolInside(outside,avatar,compact);
  try{
    const player={},outer=doorFor('well'),b=walk.enter(outer);
    const {floor,room}=walk.state;
    const meshes=room.scene.children.filter(o=>o.isMesh);
    const art=(w,h)=>meshes.find(m=>m.material.map?.image.width===w&&m.material.map.image.height===h);
    // The upward view resolves five banks of windows, six repetitions
    // vertically. Both sets of lift doors have the same material.
    const windows=meshes.find(m=>m.material.isMeshBasicMaterial&&m.material.map?.image.width===512);
    assert.equal(windows.geometry.index.count,6*5*6);
    assert.equal(art(320,512).geometry.index.count,2*2*6);
    assert.ok(art(768,768).material.map.image.labels.some(t=>t.includes('class of 2019')));
    assert.equal(wellViews.length,6);
    assert.deepEqual(Object.values(roomFilms.well).map(v=>v[1]),[206,207,213,212,214,755]);
    for(const [i,[x,y,z]] of wellViews.slice(0,2).entries()){
      const delta=new Vector3(0,i?15.7:1,i?-10:-6).sub(new Vector3(x,y,z));
      const hits=new Raycaster(new Vector3(x,y,z),delta.clone().normalize(),0,delta.length()-.1).intersectObjects(meshes,false);
      assert.equal(hits.length,0,i?'Across to the gallery':'Down to the hedges');
    }
    function to(x,z){
      const n=Math.ceil(Math.hypot(x-b.x,z-b.z)/.09);
      for(let i=n;i>0;i--){
        const X=b.x,Z=b.z;
        floor.move(b,(x-X)/i,(z-Z)/i);
        b.dx=b.x-X;b.dz=b.z-Z;
        if(walk.advance(player))return;
      }
      assert.ok(Math.hypot(b.x-x,b.z-z)<.015,'Route blocked at '+[b.x,b.z]);
    }
    to(-5.75,15.19);to(-5.75,-14.2);
    to(-6.77,-14.2);to(-6.77,-15.39);
    assert.equal(b.y,14.4);
    assert.equal(walk.state.room,room);
    to(-5.75,11.34);to(0,11.34);
    floor.move(b,0,-3);
    assert.ok(b.z>10.26&&b.z<10.58,'No crossing the upper parapet');
    to(0,11.34);to(-5.75,11.34);to(-5.75,-14.2);
    to(-4.66,-14.2);to(-4.66,-15.39);
    assert.equal(b.y,0);
    to(-5.75,15.19);to(0,15.19);to(0,16.35);
    assert.equal(walk.state,null);
    assert.equal(avatar.root.parent,outside);
    assert.equal(room.floors.length,0);
  }finally{
    walk.release();
    if(doc)globalThis.document=doc;else delete globalThis.document;
  }
});
