import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSchoolRoom} from '../school-room.js';
import {makeLesson} from '../school-lessons.js';
import {makeInternationalHall} from '../school-international-hall.js';
import {makeBadminton} from '../school-badminton.js';
import {makeWell} from '../school-well.js';
import {roomFittings,firePoint,turned} from '../school-details.js';

function fixtures(work){
  const previous=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,
    getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  try{work()}finally{globalThis.document=previous}
}
function shader(m){
  const s={uniforms:{},vertexShader:'#include <common>\n#include <project_vertex>',
    fragmentShader:'#include <common>\n#include <color_fragment>'};
  m.onBeforeCompile(s);
  return s;
}
const meshes=room=>room.scene.children.filter(o=>o.isMesh);

test('classroom windows darken at night and mirror the ceiling tubes',()=>fixtures(()=>{
  const room=makeSchoolRoom(W=>makeLesson(W,{id:'senses',depth:9.75}),true);
  const pane=meshes(room).map(m=>m.material).find(m=>m.userData.outlook);
  assert.ok(pane?.map,'the painted day view stays');
  const program=shader(pane),{paneHour,paneLamp,paneLampY}=program.uniforms;
  // Same expression for both, apart from the day colour.
  assert.match(program.fragmentShader,/\?nightView\(r,n\):diffuseColor\.rgb;/);
  const lamps=paneLamp.value.filter(v=>v.z>0);
  assert.ok(lamps.length>=12&&lamps.length<=24);
  // Every mirrored tube lies within the room and just below its ceiling.
  for(const [i,l] of lamps.entries()){
    assert.ok(Math.abs(l.x)<4.8&&l.y>0&&l.y<9.75&&l.w>l.z);
    assert.ok(paneLampY.value[i]>2.7&&paneLampY.value[i]<3.29);
  }
  const print=meshes(room).map(m=>m.material).find(m=>m.isMeshBasicMaterial&&m.map&&m!==pane);
  const levels=[];
  for(const t of [0,1,2]){
    room.setSky(t,0);
    assert.deepEqual([paneHour.value.x,paneHour.value.y],[t===1?1:0,t===2?1:0]);
    levels.push(print.color.r);
    assert.equal(pane.color.r,1);
  }
  // Posters, walls and lamps share the camera's exposure, so they dim
  // together. Dimming the prints here as well would do it twice.
  assert.deepEqual(levels,[1,1,1]);
  const exposure=JSON.parse(/ROOM_EXPOSURE=(\[[^\]]+\])/.exec(readFileSync(new URL('../app.js',import.meta.url),'utf8'))[1].replace(/(^|[\[,])\./g,'$10.'));
  assert.ok(exposure[1]<=exposure[0]&&exposure[2]<exposure[1]&&exposure[2]/exposure[0]>.5);
  room.dispose();
}));

test('corridor and badminton panes use the same view without a texture',()=>fixtures(()=>{
  for(const draw of [W=>makeInternationalHall(W,2,.9),makeBadminton]){
    const room=makeSchoolRoom(draw,true);
    const pane=meshes(room).map(m=>m.material).find(m=>m.userData.outlook&&!m.map);
    assert.ok(pane);
    room.setSky(2,0);
    assert.equal(pane.userData.outlook.y,1);
    room.dispose();
  }
}));

test('classrooms across the lightwell light up bay by bay',()=>fixtures(()=>{
  const room=makeSchoolRoom(W=>makeWell(W),true);
  const code=meshes(room).map(m=>m.material).filter(m=>m.map&&m.userData.outlook)
    .map(m=>shader(m).fragmentShader);
  assert.ok(code.some(s=>s.includes('?litPane(diffuseColor.rgb):')));
  room.dispose();
}));

test('wall fittings stay flush and the extinguisher box blocks the walker',()=>{
  const room=makeSchoolRoom(W=>{
    W.box('plain',0,-.1,4,8,.1,8,'#ffffff');
    roomFittings(W,8,8,3.2,{z:2,width:1.2});
    firePoint(W,-4,6,Math.PI/2);
  },true);
  const [{geometry}]=meshes(room),p=geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const y=p.getY(i);
    if(y<=.01)continue;
    const wall=Math.min(p.getX(i)+4,p.getZ(i),8-p.getZ(i),3.2-y);
    assert.ok(wall>-.001&&wall<.21,[p.getX(i),y,p.getZ(i)].join());
  }
  // Keep the whole classroom set below the cost of the lamp ends it replaced.
  assert.ok(geometry.index.count/3<12+140+50);
  assert.ok(!room.floors[0].safe(-3.85,6)&&room.floors[0].safe(-3,6));
  room.dispose();
});

test('turned parts have outward faces and smooth unit normals',()=>{
  const room=makeSchoolRoom(W=>turned(W,'metal',0,0,0,[[.1,0],[.04,.1],[.12,.3]],'#ffffff',12),true,[]);
  const {index,attributes:{position:p,normal:n}}=meshes(room)[0].geometry;
  for(let i=0;i<index.count;i+=3){
    const [a,b,c]=[0,1,2].map(k=>{const j=index.getX(i+k);return [p.getX(j),p.getY(j),p.getZ(j)]});
    const u=b.map((v,k)=>v-a[k]),v=c.map((w,k)=>w-a[k]);
    const x=u[1]*v[2]-u[2]*v[1],z=u[0]*v[1]-u[1]*v[0];
    assert.ok(x*(a[0]+b[0]+c[0])+z*(a[2]+b[2]+c[2])>0);
  }
  for(let i=0;i<n.count;i++)assert.ok(Math.abs(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))-1)<.02);
  room.dispose();
});
