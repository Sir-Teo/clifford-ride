import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSchoolRoom} from '../school-room.js';
import {makeFoyer,foyerDoors} from '../school-entries.js';

for(const compact of [true,false])test('upper elementary reading displays and both wing approaches in '+(compact?'compact':'full'),()=>{
  const labels=[],old=globalThis.document;
  const g=new Proxy({fillText:t=>labels.push(t)},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  let room;
  try{room=makeSchoolRoom(W=>makeFoyer(W,'upper'),compact)}
  finally{if(old)globalThis.document=old;else delete globalThis.document}
  const meshes=room.scene.children.filter(o=>o.isMesh);
  const art=meshes.filter(m=>m.material.map);
  // Both subjects and the folded projects still fit in the left half
  // of the same poster. No further canvas or draw call.
  assert.equal(meshes.length,6);
  assert.equal(art.length,2);
  assert.ok(meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<4400);
  const board=art.find(m=>m.material.map.image.width===(compact?440:640));
  for(const t of ['March Into Reading','英文读书月','book characters','Plot','Stars','MARCH  2025','1,100,000'])assert.ok(labels.includes(t));
  const {position:p,normal:n,uv}=board.geometry.attributes;
  const projects=new Map();
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i);
    if(Math.abs(x)<1.7||z< -9.3||Math.abs(z+5.02)<1.1)continue;
    const key=Math.sign(x)+','+Math.round(z);
    if(!projects.has(key))projects.set(key,{faces:new Map(),bottom:Infinity,edge:0});
    const project=projects.get(key);
    const face=[n.getX(i),n.getY(i),n.getZ(i)].map(v=>Math.round(v*20)).join();
    const {faces}=project;
    faces.set(face,(faces.get(face)||0)+1);
    project.bottom=Math.min(project.bottom,p.getY(i));
    project.edge=Math.max(project.edge,Math.abs(x));
    assert.ok(uv.getX(i)>0&&uv.getX(i)<.5&&uv.getY(i)>0&&uv.getY(i)<.38);
  }
  assert.equal(projects.size,4);
  for(const {faces,bottom,edge} of projects.values()){
    assert.equal(faces.size,12);
    for(const count of faces.values())assert.equal(count,9);
    assert.ok(Math.abs(bottom-1.247)<.001&&edge<2.169);
  }
  const floor=room.floors[0];
  for(let z=-1.02;z> -9.3;z-=.1)
    for(const x of [-1.35,0,1.35])assert.ok(floor.safe(x,z),[x,z].join());
  for(const d of [foyerDoors('upper')[0],...[-1,1].map(s=>({x:2.35*s,z:-6.91,h:s*Math.PI/2,id:'branch'}))]){
    for(let i=.5;i<=1.8;i+=.1)
      assert.ok(floor.safe(d.x-i*Math.sin(d.h),d.z+i*Math.cos(d.h)),d.id);
  }
  room.dispose();
  assert.ok(art.every(m=>!m.material.map.image.width));
});
