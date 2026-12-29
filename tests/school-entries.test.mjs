import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Scene} from '../lib/three.module.min.js';
import {doorFor,doorstep,entering,entrances,foyerDoors,foyers} from '../school-entries.js';
import {schoolInside} from '../school-inside.js';
import {schoolDirectory} from '../school-directory.js';
import {schoolDoor,schoolStart} from '../school-door.js';

function fixtures(run){
  const previous=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  try{run()}
  finally{if(previous)globalThis.document=previous;else delete globalThis.document}
}

test('every directory entry can be reached without the directory',()=>{
  const destinations=['lower'];
  for(const d of entrances){
    for(const {id} of foyers[d.id]?foyerDoors(d.id):[d]){
      assert.equal(doorFor(id),d);
      destinations.push(id);
    }
    const {h}=d,dx=Math.sin(h),dz=-Math.cos(h);
    const at=doorstep(d,.48);
    assert.equal(entering(entrances,{...at,dx,dz}),d);
    for(const [u,v] of [[0,0],[-dx,-dz],[dz,-dx],[-dz,dx]])
      assert.equal(entering(entrances,{...at,dx:u,dz:v}),undefined);
  }
  assert.deepEqual(destinations.sort(),schoolDirectory.map(([id])=>id).sort());
});

test('the lawn and lower court share a continuous route and two separate flights of steps',()=>fixtures(()=>{
  const scene=new Scene(),d=schoolDoor(scene,()=>33,true),{x,z}=schoolStart;
  d.update(x,z,0);
  let y=33;
  for(let i=0;i<=1268;i++){
    const Z=-126.4+i*.025;
    assert.equal(d.pass(x,Z),Z< -94.91?true:undefined,String(Z));
    assert.equal(d.pass(x,Z,34.97),Z< -94.91?true:undefined,String(Z));
    const h=d.level(x,Z);
    if(i)assert.ok(Math.abs(h-y)<.04,String(Z));
    y=h;
  }
  assert.equal(d.pass(x+.62,-115.45),false);
  assert.equal(d.pass(x-.62,-95.65),false);
  assert.equal(d.pass(x+2.15,-108),false);
  d.update(100,100,0);assert.equal(scene.children.length,0);
}));

test('all foyer doors return to their own side and release room resources',()=>fixtures(()=>{
  const scene=new Scene(),avatar={root:new Group()};
  scene.add(avatar.root);
  const walk=schoolInside(scene,avatar,true);
  for(const outer of entrances.filter(d=>foyers[d.id])){
    const player=doorstep(outer,.49);
    player.dx=Math.sin(player.h);player.dz=-Math.cos(player.h);
    walk.advance(player);
    assert.equal(walk.state.id,outer.id);
    for(const d of foyerDoors(outer.id)){
      const {floor,body}=walk.state;
      const {h}=d,dx=Math.sin(h),dz=-Math.cos(h);
      Object.assign(body,doorstep(d,1.44),{dx,dz});
      assert.ok(floor.safe(body.x,body.z));
      floor.move(body,dx*.96,dz*.96);
      walk.advance(player);
      if({high:'ca',sports:'dance',upper:'classroom'}[outer.id]===d.id){
        // At the old trigger point we can now see through the jamb.
        // Continue through the opening and back on the same floor.
        const {room,marker}=walk.state,from={...body},heading=body.h;
        assert.equal(walk.state.id,outer.id);
        for(const sign of [1,-1]){
          for(let i=0;i<28;i++){
            const {x,z}=body;
            body.dx=.076*dx*sign;
            body.dz=.076*dz*sign;
            floor.move(body,body.dx,body.dz);
            assert.equal(walk.advance(player),undefined);
            assert.ok(Math.hypot(body.x-x-body.dx,body.z-z-body.dz)<1e-5,d.id);
            assert.equal(body.h,heading);
            assert.equal(walk.state.body,body);
            assert.equal(walk.state.room,room);
            assert.equal(walk.state.floor,floor);
            assert.equal(walk.state.marker,marker);
            assert.deepEqual(marker.mat.position.toArray(),[0,.055,-.61]);
            assert.equal(avatar.root.parent,room.scene);
          }
          assert.equal(walk.state.id,sign>0?d.id:outer.id);
          assert.equal(walk.state.doors.length,sign>0?0:5);
          if(sign>0)assert.deepEqual(walk.state.exit,d);
        }
        assert.ok(Math.hypot(body.x-from.x,body.z-from.z)<1e-5);
        continue;
      }
      const {id,body:b,exit,room,marker}=walk.state;
      assert.equal(id,d.id);
      assert.equal(avatar.root.parent,room.scene);
      assert.ok(walk.state.floor.safe(b.x,b.z));
      Object.assign(b,doorstep(exit,-.27),{h:exit.h+Math.PI,dx:-Math.sin(exit.h),dz:Math.cos(exit.h)});
      walk.advance(player);
      assert.equal(walk.state.id,outer.id);
      assert.equal(room.scene.children.length,0);
      assert.equal(room.floors.length,0);
      assert.equal(marker.mat.material.map.image.width,0);
      const a=walk.state.body;
      const outside=doorstep(d);
      assert.ok(Math.hypot(a.x-outside.x,a.z-outside.z)<.001);
      assert.ok(Math.cos(a.h-h)<-.99);
    }
    const {body:b,exit}=walk.state;
    Object.assign(b,exit,{dx:0,dz:.1});
    walk.advance(player);
    assert.ok(!walk.state);
    assert.equal(avatar.root.parent,scene);
    assert.equal(scene.children.length,1);
  }
}));
