import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene,Frustum,Matrix4,PerspectiveCamera,Raycaster,Vector3} from '../lib/three.module.min.js';
import {schoolDoor} from '../school-door.js';
import {doorFor,names} from '../school-entries.js';
import {cisRooms} from '../school-cis.js';
import {steps} from '../international-plan.js';

const label=id=>names(id).slice(0,2).join(' · ');
const X=304.5,aisle=-329.25,rail=-327.98,link=291.28;
const caps={
  lobby:[6,4000],well:[11,24000],passage:[3,550],shelves:[9,37000],
  drama:[13,14000],art:[9,34000],maker:[8,25000]
};
const extra={lobby:'International lobby · 国际楼大堂',passage:'Library passage · 图书馆走廊'};
for(const compact of [true,false])test('CIS south doors to the garden, both lift landings and west studios, compact='+compact,t=>{
  const prev=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  t.after(()=>{if(prev)globalThis.document=prev;else delete globalThis.document});
  const scene=new Scene(),door=schoolDoor(scene,()=>31.33,compact,31.58),{wing}=door;
  const b={x:X,z:-325.5,y:wing.level(X,-325.5),h:0,dx:0,dz:0};
  const cam=new PerspectiveCamera(62,1.7,.035,600);
  const group=id=>scene.getObjectByName(extra[id]??label(id));
  const sync=()=>door.update(b.x,b.z,0,0,b.y+1.62,b);
  const seen=new Map();
  function budget(id){
    const o=group(id);
    assert.ok(o,id+' loaded');
    const [limit,max]=caps[id];
    let tris=0;
    for(const m of o.children){
      assert.equal(m.layers.mask,id==='lobby'||id==='well'?3:2,id);
      assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
      tris+=m.geometry.index.count/3;
    }
    assert.ok(o.children.length<=limit&&tris>0&&tris<max,[id,o.children.length,tris].join(' '));
    const maps=o.children.flatMap(m=>m.material.map?[m.material.map]:[]);
    seen.set(o,maps);
    return o;
  }
  function walk(x,z,liftTo){
    const n=Math.ceil(Math.hypot(b.x-x,b.z-z)/.026);
    for(let i=n;i>0;i--){
      b.dx=(x-b.x)/i;b.dz=(z-b.z)/i;
      b.x+=b.dx;b.z+=b.dz;b.h=Math.atan2(b.dx,-b.dz);
      assert.equal(door.pass(b.x,b.z,null,b.y),true,'feet '+[b.x,b.y,b.z]);
      const y=door.level(b.x,b.z,b.y);
      assert.ok(Math.abs(y-b.y)<.015,'height '+[b.x,b.y,b.z,y]);
      b.y=y;
      assert.equal(door.pass(b.x,b.z,y+1.62,y),true,'camera '+[b.x,y,b.z]);
      if(wing.lift(b)){
        assert.notEqual(liftTo,undefined,'unintended lift');
        assert.equal(b.y,wing.height(liftTo));
        assert.equal(wing.storey(b),liftTo);
        assert.deepEqual([b.dx,b.dz,b.h],[0,0,Math.PI/2]);
        assert.ok(Math.hypot(b.x-290.3,b.z-z)<.01);
        sync();
        assert.equal(door.pass(b.x,b.z,null,b.y),true);
        assert.equal(wing.location(b).id,'well');
        return;
      }
      if(i%14===0)sync();
    }
    assert.equal(liftTo,undefined,'missed lift');
    sync();
  }
  function look(x,z,h){
    cam.position.set(x,b.y+1.62,z);
    cam.rotation.set(0,-h,0,'YXZ');
    return wing.enclosed(cam);
  }
  // Trace both ways through the displayed meshes in world space. The
  // collision override alone cannot catch a surviving wall or folded leaf.
  function clearDoor(x,z,west=false){
    scene.updateMatrixWorld(true);
    const ray=new Raycaster();
    ray.layers.enableAll();
    ray.far=1.8;
    for(const d of [-1,1])for(const offset of [-.36,0,.36]){
      const dir=west?new Vector3(d,0,0):new Vector3(0,0,d);
      const start=new Vector3(x+(west?0:offset),b.y+1.72,z+(west?offset:0));
      ray.set(start.addScaledVector(dir,-.9),dir);
      const first=ray.intersectObjects(scene.children,true)[0];
      assert.ok(!first,'Blocked at '+[x,z,offset]+' by '+first?.object.parent?.name);
    }
  }
  function visit(id,farthest){
    const {x,z,storey}=doorFor(id),arrival=wing.arrival(null,false,id);
    assert.equal(wing.storey(b),storey);
    assert.equal(arrival.y,b.y);
    const returnX=b.x;
    assert.equal(wing.location(b),undefined);
    assert.ok(look(b.x,z,-Math.PI/2));
    const studio=budget(id);
    assert.ok(studio.visible);
    clearDoor(x,z,true);
    // Crossing the label must not open the adjacent wall or the lintel.
    assert.equal(door.pass(x,z+.75,null,b.y),false);
    assert.equal(door.pass(x,z,b.y+2.42,b.y),false);
    for(const s of [-1,1])assert.ok(door.pass(x,z+s*.36,b.y+1.74,b.y));
    walk(arrival.x,arrival.z);
    assert.equal(wing.location(b).id,id);
    assert.equal(b.z,z);
    walk(farthest,z);
    assert.equal(wing.location(b).id,id);
    assert.ok(look(b.x,b.z,-Math.PI/2));
    assert.ok(studio.visible);
    assert.ok(wing.branches[id].every(p=>p.slice(0,6).every(Number.isFinite)));
    walk(returnX,z);
    assert.equal(wing.location(b),undefined);
  }

  sync();
  const court=budget('well');
  budget('lobby');
  walk(X,aisle);
  walk(X,-331.68);
  assert.equal(wing.location(b).id,'well');
  // The walker stays on 1F while the third camera looks along 5F.
  // Repeated frames must share one passage, with the library hidden.
  const [cx,cy,cz,bearing]=wing.branches.well[2];
  cam.position.set(cx,cy,cz);
  cam.rotation.set(0,-bearing*Math.PI/180,0,'YXZ');
  let above;
  for(let frame=0;frame<3;frame++){
    door.update(cx,cz,0,0,cy,b);
    assert.ok(wing.enclosed(cam));
    assert.ok(group('passage')?.visible);
    assert.ok(!group('shelves')?.visible);
    if(frame)assert.equal(group('passage').uuid,above);
    above=group('passage').uuid;
    wing.showRooms();
  }
  sync();
  clearDoor(X,-331.49);
  clearDoor(X,-341.5);
  assert.equal(door.pass(X,-333.69,null,b.y),false,'display case');
  assert.equal(door.pass(X,-346.5,null,b.y),false,'hedges');
  for(const [side,car] of [[-1,-342.21],[1,-343.79]]){
    walk(X+3.1*side,-331.68);
    walk(b.x,-335.5);
    // Looking back between the sofas, the front hall cannot disappear.
    look(b.x,b.z,Math.PI);
    assert.ok(scene.getObjectByName('International · 国际楼').children.some(o=>o.isMesh&&o.visible));
    assert.ok(budget('lobby').visible);
    walk(b.x,-343.01);
    assert.ok(look(b.x,b.z,0));
    assert.ok(court.visible);
    walk(290.3,b.z);
    walk(289.27,b.z); // straight into the call panel, no floor change
    walk(290.3,b.z);
    walk(b.x,car);
    assert.equal(wing.lift({...b,x:289.3,dx:.04}),undefined,'walking away');
    walk(289.27,b.z,4);
    assert.equal(door.pass(link,-341.5,b.y+2.42,b.y),false);
    for(const s of [-1,1])assert.ok(door.pass(link+s*.36,-341.5,b.y+1.7,b.y));
    if(side===-1){
      walk(290.3,-343.79);
      walk(289.27,b.z,0);
      walk(291.28,-343.01); // rejoin the aisle before passing the planters
      walk(X+3.1,-343.01);
      walk(b.x,-331.68);
      walk(X,b.z);
    }
  }
  walk(link,-343.01);
  const passage=budget('passage');
  assert.ok(look(b.x,b.z,Math.PI));
  assert.ok(passage.visible);
  clearDoor(link,-341.5);
  walk(link,-334.25);
  visit('shelves',284.3);
  walk(link,aisle);
  const lower=X+steps.begin-1,upper=X+steps.end+1;
  for(const id of ['drama','art','maker',null]){
    walk(upper,aisle);walk(upper,rail);walk(lower,rail);walk(lower,aisle);
    if(!id)break;
    const {z}=doorFor(id);
    walk(291.4,z);
    visit(id,286);
  }
  walk(X,aisle);walk(X,-325.5);
  assert.equal(wing.location(b),undefined);
  wing.update(220,0,0,0);
  for(const [o,maps] of seen){
    assert.equal(o.parent,null,o.name);
    assert.equal(o.children.length,0,o.name);
    for(const map of maps)assert.equal(map.image.width+map.image.height,0,o.name+' released texture');
  }
});

for(const compact of [true,false])test('CIS west studios load on a sightline or a crossing, compact='+compact,t=>{
  const prev=globalThis.document,gradient={addColorStop(){}};
  const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  t.after(()=>{if(prev)globalThis.document=prev;else delete globalThis.document});
  const scene=new Scene(),height=i=>33+3.6*i,rooms=cisRooms(scene,compact,height,1);
  const cam=new PerspectiveCamera(60,1.6,.1,300),view=new Frustum(),matrix=new Matrix4();
  for(const id of ['maker','art','drama','shelves']){
    const {z,storey:i}=doorFor(id),x=i===4?link:291.4;
    const studio=()=>scene.getObjectByName(label(id));
    const face=side=>{
      rooms.update(x,z,i,0,0);
      cam.position.set(x,height(i)+1.62,z);
      cam.lookAt(x+side,cam.position.y,z);cam.updateMatrixWorld();
      view.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
      rooms.visible(x,z,i,view,false);
    };
    face(1);
    assert.ok(!studio(),id+' behind the camera');
    assert.ok(!scene.getObjectByName(label('well')),'outside the lift sightline');
    face(-1);
    const visible=studio();
    assert.ok(visible?.visible,id+' across the sill');
    face(1);face(-1);
    assert.ok(studio()===visible,'reuse across quick turns');
    rooms.update(210,0,i,0,0);
    assert.ok(!studio());
    rooms.update(290.4,z,i,0,0);
    assert.ok(studio(),id+' ready before walking through backwards');
    rooms.update(210,0,i,0,0);
  }
});
