import test from 'node:test';
import assert from 'node:assert/strict';
import {motion,followCamera,locomotion,stickAxes} from '../third-person.js';
import {campusStart,nearestStop} from '../campus-guide.js';
import {campusStops} from '../campus-grounds.js';
import {schoolDirectory} from '../school-directory.js';
import {schoolDoor,schoolStart} from '../school-door.js';
import * as T from '../lib/three.module.min.js';

test('camera-relative walking and running preserve speed along every diagonal',()=>{
  for(let i=0;i<12;i++)for(const run of [true,false]){
    const h=i*Math.PI/6,speed=run?5.4:2.2;
    const {dx,dz}=motion(h,0,1,run);
    assert.ok(Math.abs(dx-speed*Math.sin(h))<1e-8);
    assert.ok(Math.abs(dz+speed*Math.cos(h))<1e-8);
    for(const side of [-1,1]){
      const v=motion(h,side,1,run);
      assert.ok(Math.abs(Math.hypot(v.dx,v.dz)-speed)<1e-8);
    }
  }
});

test('a parked neighbour behind the walker leaves the door visible on portrait phones',()=>{
  const cam=followCamera((x,z)=>z<1.18);
  function pose(aspect){
    cam.reset(0);
    return cam.follow({x:0,y:0,z:0,h:0},.05,0,false,{y:0},aspect,1);
  }
  const portrait=pose(390/844),wide=pose(1032/632);
  assert.equal(portrait.fade,0);
  assert.ok(wide.fade>.9);
  assert.equal(portrait.z,wide.z);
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

test('first stride and shift changes cover the same distance at 20, 60 and 144 Hz',()=>{
  const run=hz=>{
    const pace=locomotion();
    let distance=0;
    for(const sprint of [false,true,false]){
      let speed;
      for(let i=0;i<hz;i++){
        speed=-pace.move(0,0,1,sprint,1/hz).dz;
        distance+=speed/hz;
      }
      assert.ok(Math.abs(speed-(sprint?5.4:2.2))<1e-10);
    }
    return distance;
  };
  assert.ok(Math.abs(run(20)-run(144))<1e-10);
  assert.ok(Math.abs(run(60)-run(144))<1e-10);
});

test('steering, braking and reversing keep doorways precise',()=>{
  const control=locomotion(),move=(h,side,forward)=>control.move(h,side,forward,true,.05);
  const first=move(0,0,1);
  assert.ok(first.dz<0&&first.dz> -2);
  for(let i=0;i<8;i++)move(0,0,1);
  assert.ok(move(Math.PI/2,0,1).dx>5.39);
  assert.ok(Math.abs(move(0,1,0).dz)<1e-9);
  const reverse=move(0,-1,0);
  assert.ok(reverse.dx<0&&Math.abs(reverse.dx-first.dz)<1e-8);
  assert.deepEqual(move(0,0,0),{dx:0,dz:0});
  assert.deepEqual(move(0,0,1),first);
  control.reset();
  assert.deepEqual(move(0,0,1),first);
});

test('the stick allows fine steps and caps diagonals at the straight-line pace',()=>{
  assert.deepEqual(stickAxes(.04,.03),{a:0,b:0});
  assert.deepEqual(stickAxes(.03,1),{a:0,b:1});
  const half=stickAxes(0,.545);
  assert.ok(Math.abs(half.b-.5)<1e-9);
  const diag=stickAxes(2,2);
  assert.ok(Math.abs(Math.hypot(diag.a,diag.b)-1)<1e-10);
  const v=locomotion().move(0,0,.01,false,.05);
  assert.ok(Math.abs(v.dz+.022)<1e-9);
});

test('sprint camera eases back in the open and respects walls and reduced motion',()=>{
  let wall=10;
  const follow=followCamera((x,z)=>z<wall);
  follow.reset(0);
  const frame=(speed,indoors=false,calm=false)=>follow.follow(
    {x:0,y:0,z:0,h:0,dx:0,dz:-speed},.05,speed*.05,indoors,{y:0},1.5,1,0,calm);
  const walk=frame(2.2);
  assert.equal(walk.widen,0);
  const launch=frame(5.4);
  for(let i=0;i<24;i++)frame(5.4);
  const run=frame(5.4);
  assert.ok(launch.widen>0&&launch.widen<run.widen);
  assert.ok(run.z>walk.z+.25&&run.widen===4);
  const doorway=frame(5.4,true);
  assert.ok(doorway.widen>2&&doorway.widen<4);
  assert.ok(doorway.z<run.z&&doorway.z>run.z-.5);
  for(let i=0;i<22;i++)frame(5.4,true);
  assert.equal(frame(5.4,true).widen,2);
  wall=.7;assert.ok(frame(5.4).z<wall);
  wall=10;
  for(let i=0;i<28;i++)frame(0);
  assert.equal(frame(0).widen,0);
  follow.reset(0);
  const calm=frame(5.4,false,true);
  assert.equal(calm.widen,0);
  assert.equal(calm.z,walk.z);
});

test('a player approaching the football can see past the shoulder on wide and tall screens',()=>{
  for(const aspect of [1180/680,390/844]){
    const rig=followCamera(()=>true);
    const body={x:303.15,y:0,z:-165.1,h:Math.PI};
    const frame=weight=>rig.follow(body,.05,0,false,{y:0},aspect,1,1,true,weight);
    rig.reset(body.h);
    for(let i=0;i<8;i++)frame(1);
    const v=frame(1),camera=new T.PerspectiveCamera(58,aspect,.03,180);
    camera.position.set(v.x,v.y,v.z);
    camera.rotation.set(v.pitch,-v.yaw,0,'YXZ');camera.updateMatrixWorld();
    const ball=new T.Vector3(body.x,.113,body.z+2.35).project(camera);
    const arm=new T.Vector3(body.x-.36,1.18,body.z).project(camera);
    assert.ok(Math.abs(ball.x)<.56&&Math.abs(ball.y)<.63);
    assert.ok(ball.x>arm.x+.035);
    assert.ok(frame(0).yaw>v.yaw&&frame(0).yaw<body.h);
    for(let i=0;i<25;i++)frame(0);
    assert.equal(frame(0).yaw,body.h);
  }
});
