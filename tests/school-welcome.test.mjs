import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3,Raycaster} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {makeInternationalHall} from '../school-international-hall.js';
import {welcomeHall} from '../school-welcome.js';
import {lessons} from '../international-plan.js';

test('the welcome board reuses the four programme plates and upright landscape covers',()=>{
  const plates=[],covers=[];
  const noop=()=>{};
  welcomeHall({
    buf:()=>({nv:0,quad:noop,tri:noop,v:noop}),
    lin:()=>[1,1,1],box:noop,
    panel(m,...p){if(m==='exhibit')plates.push(p.at(-1))},
    plane(m,...p){if(m==='exhibit')covers.push(p.at(-1))}
  },(x,y,w,h)=>[[x,y+h],[x+w,y+h],[x+w,y],[x,y]],lessons);
  assert.deepEqual(plates.map(p=>p[3]),lessons.map((_,i)=>[255*i,0]));
  assert.equal(covers.length,12);
  for(const [[x,y],[X,Y],[u,v],[U,V]] of covers){
    assert.ok(x===X&&y>Y&&u===U&&v<V&&x>u);
    assert.ok(x<1024&&Y>=404&&y<=714&&u>=0);
  }
});

for(const compact of [true,false])test('hall keeps both sides of the entrance walkable in '+(compact?'compact':'full'),()=>{
  const previous=globalThis.document;
  const ctx=new Proxy({},{get:()=>()=>{}});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  let room;
  try{
    room=makeSchoolRoom(W=>makeInternationalHall(W),compact);
    const meshes=room.scene.children.filter(o=>o.isMesh);
    assert.equal(meshes.length,7);
    assert.ok(meshes.reduce((total,m)=>total+m.geometry.index.count/3,0)<32500);
    for(const m of meshes){
      const {position,uv}=m.geometry.attributes;
      assert.ok(position.array.every(Number.isFinite));
      if(uv)assert.ok(uv.array.every(Number.isFinite));
    }
    // From the centre of the hall, the high magnets clear each room
    // plate. Only the first two sheets have a contrasting lower magnet.
    const face=(u,y)=>new Raycaster(new Vector3(1,y,-2.73-u),new Vector3(-1,0,0),0,.5)
      .intersectObjects(meshes,false)[0].point.x;
    for(let i=0;i<4;i++){
      const u=(i%2-.5)*.536,y=1.32-Math.floor(i/2)*.507;
      assert.ok(Math.abs(face(u+.045,y+.406)-.636)<.0001);
      assert.ok(Math.abs(face(u,y+.18)-.632)<.0001);
      assert.ok(Math.abs(face(u+(i%2?.041:-.037),y+.046)-(i<2?.636:.626))<.0001);
    }
    const floor=room.floors[0];
    // The route runs between the two fixtures. The booth tables and
    // the mobile directory must themselves stop the walker.
    assert.equal(floor.safe(.58,-2.74),false);
    assert.equal(floor.safe(3.74,-8.17),false);
    for(const x of [2.125,2.25,2.84]){
      for(let z=-7.8;z<=0;z+=.031)assert.ok(floor.safe(x,z),String([x,z]));
    }
    for(let x=.48;x<=4.21;x+=.03)assert.ok(floor.safe(x,0),String(x));
    assert.ok(floor.safe(1.45,-2.72));
    assert.ok(floor.safe(2.97,-4.66));
  }finally{
    room?.dispose();
    globalThis.document=previous;
  }
});
