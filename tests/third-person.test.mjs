import test from 'node:test';
import assert from 'node:assert/strict';
import {motion,followCamera} from '../third-person.js';
import {campusStart,nearestStop} from '../campus-guide.js';
import {campusStops} from '../campus-grounds.js';
import {schoolDirectory} from '../school-directory.js';
import {schoolDoor,schoolStart} from '../school-door.js';
import * as T from '../lib/three.module.min.js';

test('camera-relative walking and running preserve speed along every diagonal',()=>{
  for(let i=0;i<12;i++)for(const run of [true,false]){
    const h=i*Math.PI/6,speed=run?4.2:1.8;
    const {dx,dz}=motion(h,0,1,run);
    assert.ok(Math.abs(dx-speed*Math.sin(h))<1e-8);
    assert.ok(Math.abs(dz+speed*Math.cos(h))<1e-8);
    for(const side of [-1,1]){
      const v=motion(h,side,1,run);
      assert.ok(Math.abs(Math.hypot(v.dx,v.dz)-speed)<1e-8);
    }
  }
});

test('the camera pulls forward before a wall and eases back out after clearing it',()=>{
  let wall=5;
  const cam=followCamera((x,z)=>z<wall);
  cam.reset(0);
  const step=()=>cam.follow({x:0,y:0,z:0,h:0},.05,0,false,{y:0},1.5,1);
  const distant=step();assert.ok(distant.z>3&&distant.fade===1);
  wall=.42;
  const close=step();assert.ok(close.z<wall&&close.fade===0);
  wall=5;
  const moving=step();assert.ok(moving.z>close.z&&moving.z<distant.z);
  for(let i=0;i<50;i++)step();
  assert.ok(Math.abs(step().z-distant.z)<1e-5);
});

test('each outdoor bookmark selects its own site and every interior has a campus entry',()=>{
  assert.equal(campusStart('#walkschool').id,'lower');
  assert.equal(campusStart('#campus/missing'),undefined);
  const ids=new Set(schoolDirectory.map(([id])=>id));
  const seen=new Set();
  for(const s of campusStops){
    assert.equal(campusStart('#campus/'+s.id),s);
    assert.equal(nearestStop(s.x,s.z),s);
    for(const id of s.rooms){assert.ok(ids.has(id));seen.add(id)}
  }
  assert.deepEqual(seen,ids);
});

test('one scene owns the open classroom only while approaching the school',()=>{
  const before=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  try{
    const S=new T.Scene(),d=schoolDoor(S,()=>33,true),{x,z}=schoolStart;
    d.update(x,z,0);
    assert.equal(S.children.length,1);
    const room=S.children[0];
    assert.ok(room.children.find(m=>m.isMesh));
    const lights=room.children.find(m=>m.isGroup);
    assert.ok(!lights.visible);
    d.update(x,-128,2);
    assert.ok(lights.visible);
    let y=0;
    for(let i=0;i<250;i++){
      const Z=-126.24+i*.025;
      assert.ok(d.pass(x,Z),Z);
      const h=d.level(x,Z);assert.ok(h>=y&&h<=33.465);y=h;
    }
    assert.equal(d.pass(x-.67,-125.58),false);
    assert.ok(d.inside(x,-120)&&!d.inside(x,z));
    d.update(310,16,0);
    assert.equal(S.children.length+room.children.length,0);
  }finally{globalThis.document=before}
});

test('in portrait the walker clears the view when reversing against a classroom wall',()=>{
  const cam=followCamera((x,z)=>z<1.02);
  cam.reset(0);
  const pose=cam.follow({x:0,y:0,z:0,h:0},.05,0,true,{y:0},390/844,1);
  assert.equal(pose.fade,0);
  assert.ok(pose.y>1.55&&pose.z<1.02);
});
