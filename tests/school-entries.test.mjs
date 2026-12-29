import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Scene,PerspectiveCamera} from '../lib/three.module.min.js';
import {doorFor,doorstep,entering,entrances,foyerDoors,foyers} from '../school-entries.js';
import {schoolInside} from '../school-inside.js';
import {schoolDirectory} from '../school-directory.js';
import {schoolDoor,schoolStart} from '../school-door.js';
import {upperWalk} from '../school-upper-walk.js';
import {upperX as X,upperZ as Z,upperDoorWall} from '../upper-entry.js';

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

test('secondary and recreation foyer doors return to their own side and release room resources',()=>fixtures(()=>{
  const scene=new Scene(),avatar={root:new Group()};
  scene.add(avatar.root);
  const walk=schoolInside(scene,avatar,true);
  for(const outer of entrances.filter(d=>foyers[d.id]&&d.id!=='upper')){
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
      if({high:'ca',sports:'dance'}[outer.id]===d.id){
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


for(const compact of [true,false])test('Upper Elementary opens onto the lawn, compact='+compact,()=>fixtures(()=>{
  const scene=new Scene(),avatar={root:new Group()};
  scene.add(avatar.root);
  const hall=upperWalk(scene,()=>33.3,compact,1);
  const walk=schoolInside(scene,avatar,compact,hall);
  hall.update(X,-165,35,0,0);
  const name='Upper Elementary · 高年级教学楼',group=scene.getObjectByName(name);
  assert.ok(group.visible);
  assert.equal(hall.pass(X+.87,Z),false);
  assert.equal(hall.pass(X,Z,36.1),false);
  for(const sign of [-1,1])for(let i=0;i<=560;i++){
    const z=Z+.625-(sign<0?i:560-i)*.025;
    const p={x:X,y:hall.level(X,z),z,h:sign<0?0:Math.PI,dz:.025*sign,dx:0};
    assert.ok(Math.abs(p.y-33.52)<1e-5);
    assert.equal(hall.pass(X,z),true,String(z));
    assert.equal(hall.pass(X,z,35.12),true,String(z));
    const state={...p};
    assert.equal(walk.advance(p),undefined);
    assert.equal(walk.state,undefined);
    assert.deepEqual(p,state);
    assert.equal(avatar.root.parent,scene);
    assert.equal(hall.location(p)?.id,z>Z?undefined:z<Z-10.2?'classroom':'upper');
  }
  const cam=new PerspectiveCamera(66,16/9,.08,500);
  cam.position.set(X,35.14,Z-5);
  assert.ok(hall.enclosed(cam));
  cam.rotation.y=Math.PI;
  assert.ok(!hall.enclosed(cam),'lawn visible');
  cam.position.set(X+6,35.14,Z-14);
  assert.ok(hall.enclosed(cam),'classroom wall blocks the view');
  for(const d of foyerDoors('upper').slice(1)){
    const at=doorstep(d,.49),p={x:X+at.x,y:33.52,z:Z+at.z,h:d.h,dx:Math.sin(d.h),dz:-Math.cos(d.h)};
    assert.ok(hall.pass(p.x,p.z),d.id);
    walk.advance(p);
    const {id,room,marker,exit,body}=walk.state;
    assert.equal(id,d.id);
    assert.equal(avatar.root.parent,room.scene);
    Object.assign(body,doorstep(exit,-.27),{h:exit.h+Math.PI,dx:-Math.sin(exit.h),dz:Math.cos(exit.h)});
    assert.equal(walk.advance(p),p);
    assert.equal(walk.state,null);
    const back=doorstep(d);
    assert.equal(p.x,X+back.x);
    assert.equal(p.z,Z+back.z);
    assert.equal(p.h,d.h+Math.PI);
    assert.equal(avatar.root.parent,scene);
    assert.equal(marker.mat.material.map.image.width,0);
    assert.equal(room.floors.length,0);
    assert.equal(scene.getObjectByName(name),group);
  }
  hall.update(X,-82,35,0,0);
  assert.equal(group.parent,null);
  assert.equal(group.children.length,0);
}));

test('the facade and both survey seams clear the upper entrance in either winding',()=>{
  const line=[[306.6,-188],[307,-188],[307,-227],[307.2,-227],[307.2,-188],[311,-188.3]];
  for(const path of [line,line.slice().reverse()])for(let i=1;i<path.length;i++){
    const walls=[],batch={quad:(a,b,c)=>walls.push([a,b,c])};
    const split=upperDoorWall(batch,path[i-1],path[i],null,32,55,()=>33.3,null);
    if(i===3){assert.equal(split,false);continue}
    assert.equal(split,true);
    assert.ok(walls.some(([a,b,c])=>a[1]>36&&c[1]===55));
    for(const [a,b,c] of walls){
      if(a[1]>36||c[1]<33.52)continue;
      assert.ok(Math.min(a[0],b[0])>=X+1||Math.max(a[0],b[0])<=X-1||Math.max(a[2],b[2])<Z-19);
    }
  }
});

test('one lamp pair covers both sides of the elementary lawn at night',()=>fixtures(()=>{
  const scene=new Scene(),d=schoolDoor(scene,()=>33,true);
  for(const z of [-128,-142,-154,-160,-182,-191,-201,-185,-160,-141,-122,-108]){
    d.update(X,z,2,0,35);
    const lights=[];
    scene.traverseVisible(o=>{if(o.isPointLight)lights.push(o)});
    assert.equal(lights.length,2,String(z));
    for(const lamp of lights){
      let p=lamp;
      while(p.parent!==scene)p=p.parent;
      assert.ok(p.name.startsWith(z< -156.5?'Upper':'Lower'));
    }
  }
  d.update(X,-160,0,0,35);
  scene.traverseVisible(o=>assert.ok(!o.isPointLight));
  d.update(0,0,0);
}));
