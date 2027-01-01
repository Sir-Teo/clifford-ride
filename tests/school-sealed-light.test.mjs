import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {PerspectiveCamera,Scene} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {southRooms} from '../school-south.js';
import {entries} from '../school-south-plan.js';

function canvas(work){
  const previous=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,
    getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  try{work()}finally{globalThis.document=previous}
}
const meshes=room=>room.scene.children.filter(o=>o.isMesh);
const lights='#include <lights_fragment_begin>\n#include <lights_fragment_maps>\n#include <lights_fragment_end>';

test('a roofed room ignores the estate lights and an open court keeps them',()=>canvas(()=>{
  for(const open of [false,true]){
    const room=makeSchoolRoom(W=>{
      if(open)W.openSky();
      W.box('plain',0,0,0,4,.2,4,'#fff');W.box('plain',0,2.6,0,1.2,.05,.1,'#fff');
    },true);
    const s={uniforms:{},vertexShader:'',fragmentShader:'#include <common>\n'+lights},m=meshes(room)[0].material;
    m.onBeforeCompile(s);
    assert.equal(s.fragmentShader.includes('lights_fragment_begin'),open);
    assert.equal(s.fragmentShader.startsWith('#define ROOM_LIGHT'),!open);
    // The two variants must never share a compiled program.
    assert.equal(m.customProgramCacheKey(),open?'yard-volume':'room-volume');
    const level=[0,1,2].map(t=>(room.setSky(t,0),s.uniforms.roomLevel.value.getHex()));
    assert.equal(new Set(level).size,3);
    room.dispose();
  }
}));

test('no indoor lamp changes the number of estate lights',()=>{
  // A different count recompiles every material in view at the doorway.
  const root=new URL('../',import.meta.url);
  for(const f of readdirSync(root))if(/^(school|secondary|international)-.*\.js$/.test(f))
    assert.ok(!readFileSync(new URL(f,root),'utf8').includes('PointLight'),f);
});

test('furniture standing on the floor has no underside',()=>canvas(()=>{
  for(const [y,faces] of [[0,5],[.4,6]]){
    const room=makeSchoolRoom(W=>W.box('plain',0,y,0,1,1,1,'#fff'),true);
    assert.equal(meshes(room)[0].geometry.index.count/6,faces);
    room.dispose();
  }
}));

test('facing away from a dormitory or theatre door closes off the outdoors',()=>canvas(()=>{
  const scene=new Scene(),south=southRooms(scene,()=>0,true);
  for(const [id,into] of [['boarding',-1],['cafeteria',1],['theatre',1]]){
    const d=entries[id],x=d.x+into*.6,z=d.z-.3;
    south.update(x,z,0,0);
    const cam=new PerspectiveCamera(69,16/9,.1,900);
    cam.position.set(x,1.7,z);
    cam.lookAt(x+into*4,.9,z+.8);
    assert.equal(south.enclosed(cam),true,id);
    cam.lookAt(x-into*4,1.5,z);
    assert.equal(south.enclosed(cam),false,id);
    south.restore();
  }
  south.update(0,0,0,0);
}));
