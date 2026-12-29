import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3,DoubleSide} from '../lib/three.module.min.js';
import {followCamera} from '../third-person.js';
import {landings} from '../school-landings.js';
import {makeSchoolRoom} from '../school-room.js';
import {schoolRooms} from '../school-tour.js';
import {walkLevels,walkBy,walkingStart,roomFloor} from '../school-walk.js';

// Check the entire landing for obstructions, including the corners.
// Allow for thresholds and tile relief up to 5.5 cm above the floor.
function checkLanding(room,id,x,y,z,a){
  const meshes=room.scene.children.filter(o=>o.isMesh);
  for(const o of meshes)o.material.side=DoubleSide;
  for(const w of [-.619,0,.619])for(const d of [-.299,0,.299]){
    const from=new Vector3(x+w*Math.cos(a)+d*Math.sin(a),y+1.8,z+w*Math.sin(a)-d*Math.cos(a));
    const hit=new Raycaster(from,new Vector3(0,-1,0),0,1.84).intersectObjects(meshes,false)[0];
    assert.ok(hit&&hit.point.y<y+.055,id+' landing '+[w,d,hit?.point.y]);
  }
}

// Instruments, hanging bags, computer bays and lab benches narrow the aisles.
// A clear patch at a camera position can still be cut off from the door.
function checkExhibitAisles(id,floor,views,x,z){
  const step=1/16, queue=[[0,0]],seen=new Set([0]);
  const targets=views.map(([a,,b])=>floor.start(a,b));
  for(const [i,j] of queue){
    const a=x+i*step,b=z+j*step;
    for(let k=targets.length-1;k>=0;k--){
      const p=targets[k];
      if(Math.hypot(a-p.x,b-p.z)<step*1.5)targets.splice(k,1);
    }
    if(!targets.length)return;
    for(const [u,v] of [[i-1,j],[i+1,j],[i,j-1],[i,j+1]]){
      const key=u+4096*v;
      if(seen.has(key))continue;
      seen.add(key);
      if(floor.safe(x+u*step,z+v*step))queue.push([u,v]);
    }
  }
  assert.deepEqual(targets,[],id+' views unreachable on foot');
}

function checkStairs(id,floors,views){
  // Walk along the actual treads in both directions. A preset above a
  // railing or below an apron must not require a jump or camera shortcut.
  const flight=[[-9.43,-11.11],[-9.43,-12.78],[-11.1,-12.78],[-11.1,-18],[-9.6,-18],[-9.6,-12.78],[-9.43,-12.78]];
  const path=id==='stage'?[[-7.08,9.67],[-7.08,6.61]]:
    id==='theatre'?[[0,8.13],[0,13.67]]:
    [...flight,[-9.43,-7.65],...flight,[-9.43,-7.65]];
  const h=landings[id][3],[[x,z]]=path,p={x,z,y:h};
  const ground=floors.find(f=>f.y===h),floor=roomFloor(id,floors,p);
  const onLevel=f=>views.filter(v=>walkingStart(floors,v).floor===f);
  checkExhibitAisles(id,ground,[...onLevel(ground),[x,0,z]],...landings[id]);
  const remaining=new Set(floors.filter(f=>f!==ground));
  for(const [X,Z] of [...path,...path.slice().reverse()]){
    const n=Math.ceil(Math.hypot(p.x-X,p.z-Z)/.238);
    for(let i=n;i>0;i--){
      const y=p.y;
      floor.move(p,(X-p.x)/i,(Z-p.z)/i);
      assert.ok(Math.abs(p.y-y)<.141&&floor.safe(p.x,p.z),id+' smooth foot height');
    }
    assert.ok(Math.hypot(p.x-X,p.z-Z)<.01,id+' blocked at '+[p.x,p.z,p.y]);
    for(const f of remaining)if(Math.abs(p.y-f.y)<.01&&f.safe(p.x,p.z)){
      checkExhibitAisles(id,f,onLevel(f),p.x,p.z);
      remaining.delete(f);
    }
  }
  assert.equal(remaining.size,0,id+' inaccessible storey');
  assert.equal(p.y,h,id+' return to entry floor');
}

test('each room has a clear arrival, forward path and return to the landing',()=>{
  assert.deepEqual(Object.keys(landings).sort(),schoolRooms.map(([id])=>id).filter(id=>id!=='lower').sort());
  const before=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  try{
    for(const [id,,,draw,views] of schoolRooms)if(id!=='lower'){
      const [x,z,degrees,y]=landings[id],angle=degrees*Math.PI/180;
      for(const compact of [true,false]){
        const room=makeSchoolRoom(draw,compact,walkLevels(id));
        try{
          const floor=room.floors.find(f=>f.y===y),p={x,z};
          assert.ok(floor?.safe(x,z),id);
          assert.ok(floor.clear(x-.31*Math.sin(angle),z+.31*Math.cos(angle)),id);
          checkLanding(room,id,x,y,z,angle);
          if(id==='well'){
            const [ground,gallery]=room.floors;
            const byLevel=f=>views.filter(v=>walkingStart(room.floors,v).floor===f);
            checkExhibitAisles(id,ground,[...byLevel(ground),[-5.75,0,-15.16]],x,z);
            checkExhibitAisles(id,gallery,byLevel(gallery),-5.75,-14.2);
          }else if(room.floors.length>1)checkStairs(id,room.floors,id==='stage'?views.slice(0,6):views);
          else checkExhibitAisles(id,floor,views,x,z);
          const body={x:x+1.16*Math.sin(angle),z:z-1.16*Math.cos(angle),h:angle,y};
          assert.ok(floor.safe(body.x,body.z),id);
          for(const aspect of [390/844,1.72]){
            const cam=followCamera(floor.clear);
            cam.reset(angle);
            assert.equal(cam.follow(body,.03,0,true,{y:0},aspect,1).fade,1,id+' camera');
          }
          for(const dir of [1,-1]){
            for(let j=0;j<18;j++)walkBy(floor,p,angle,0,dir,.05);
            assert.ok(floor.safe(p.x,p.z),id);
            const distance=dir>0?1.62:0;
            assert.ok(Math.abs(Math.hypot(p.x-x,p.z-z)-distance)<1e-6,id);
          }
        }finally{room.dispose()}
      }
    }
  }finally{if(before)globalThis.document=before;else delete globalThis.document}
});

test('reading, robotics and drama spaces offer separate routes and detail views',()=>{
  for(const id of ['secondary','robotics','drama']){
    const room=schoolRooms.find(r=>r[0]===id);
    assert.ok(room&&room[1]&&room[2],id);
    assert.ok(new Set(room[4].map(([x,,z])=>[x,z].join())).size>=6,id);
  }
});
