import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {boarding,boardTime,stepOutTime} from '../boarding.js';
import {cutPanel,cabinView,carDoors,frontDoor} from '../car-door.js';
import {createWalker} from '../foot-avatar.js';

const car=(more={})=>({x:10,y:0,z:-4,h:.7,halfWidth:.95,halfLength:2.3,k:0,...more});
// A point beside the car: x to its right, z ahead.
const beside=(c,x,z)=>({x:c.x+Math.cos(c.h)*x+Math.sin(c.h)*z,y:0,z:c.z+Math.sin(c.h)*x-Math.cos(c.h)*z,h:c.h});
// A plain box car with the attributes the game's cars have.
function body(){
  const g=new T.BoxGeometry(1.9,1.2,4.6,6,8,24).translate(0,.85,0).toNonIndexed();
  g.setAttribute('kind',new T.BufferAttribute(new Float32Array(g.attributes.position.count),1));
  const m=new T.InstancedMesh(g,cabinView(new T.MeshStandardMaterial()),1);
  m.setMatrixAt(0,new T.Matrix4());
  return m;
}
const hand=(w,k)=>{
  const m=w.motion,j=(k?13:9)*3,J=m.J,p=w.body.skeleton.bones[k?13:9].matrix.elements;
  const v=[0,1,2].map(n=>p[n]*J[j]+p[4+n]*J[j+1]+p[8+n]*J[j+2]+p[12+n]);
  w.root.updateMatrixWorld(true);
  return new T.Vector3(...v).multiplyScalar(w.scale).applyMatrix4(w.root.matrixWorld);
};
const head=w=>{
  w.root.updateMatrixWorld(true);
  const J=w.motion.J,p=w.body.skeleton.bones[5].matrix.elements;
  return new T.Vector3(...[0,1,2].map(n=>p[n]*J[15]+p[4+n]*J[16]+p[8+n]*J[17]+p[12+n])).multiplyScalar(w.scale).applyMatrix4(w.root.matrixWorld);
};
const setup=(more={})=>{
  const avatar=createWalker(null,()=>false,undefined,undefined,more.id??'student',false);
  return {avatar,b:boarding({avatar,ground:()=>0,...more})};
};

test('getting in and out takes under a second and calls back once',()=>{
  assert.ok(boardTime<.9&&stepOutTime<.9);
  for(const side of [-1,1])for(const way of ['enter','leave']){
    const {avatar,b}=setup(),c=car();
    let calls=0,t=0;
    assert.equal(b[way](c,side,()=>calls++,{place:beside(c,side*1.6,-.4)}),true);
    assert.ok(b.active);
    while(b.active&&t<2){b.update(1/60);avatar.update(0,0,0,0,0,1/60);t+=1/60;assert.equal(calls,b.active?0:1)}
    assert.ok(t<.92);
    assert.equal(avatar.act,null);
    b.update(1/60);
    assert.equal(calls,1);
  }
});

test('reduced motion is instant, and a tap skips the rest',()=>{
  let calls=0;
  const still=setup({calm:true});
  assert.equal(still.b.enter(car(),-1,()=>calls++),false);
  assert.equal(calls,1);assert.ok(!still.b.active&&!still.avatar.act);
  const {avatar,b}=setup(),mesh=body();
  b.enter(car(),-1,()=>calls++,{mesh});
  for(let i=0;i<20;i++)b.update(1/60);
  assert.ok(b.doors.tray.visible);
  b.skip();b.skip();
  assert.equal(calls,2);
  assert.ok(!b.active&&!avatar.act&&!b.doors.tray.visible);
  assert.equal(mesh.material.userData.cabin.gap.value.w,0);
});

test('the body moves smoothly from the kerb to the seat and back',()=>{
  for(const side of [-1,1])for(const k of [0,3,6]){
    const {avatar,b}=setup(),c=car({k}),mesh=body();
    for(const way of ['enter','leave']){
      let last=null,worst=0;
      const place=beside(c,side*1.62,-.4);
      b[way](c,side,null,{place,mesh});
      for(let t=0;t<1&&b.active;t+=1/60){
        avatar.update(0,0,0,0,0,1/60);
        const now=head(avatar);
        if(last)worst=Math.max(worst,now.distanceTo(last));
        last=now;
        if(way==='enter'||t>1/60)assert.ok(now.y>.9&&now.y<1.75,`${now.y}`);
        b.update(1/60);
      }
      // Under a second for the whole move is quick, but never a cut.
      assert.ok(worst<.15,`${way} ${side} ${k}: ${worst}`);
      if(way==='enter'){
        const seat=beside(c,side*.38,frontDoor(k).z0+.14);
        assert.ok(Math.hypot(last.x-seat.x,last.z-seat.z)<.4,`${Math.hypot(last.x-seat.x,last.z-seat.z)}`);
      }else assert.ok(Math.hypot(last.x-place.x,last.z-place.z)<.25);
    }
  }
});

test('the hand is on the door while it opens',()=>{
  const {avatar,b}=setup(),c=car(),mesh=body();
  mesh.position.set(c.x,c.y,c.z);mesh.rotation.y=Math.PI-c.h;
  b.enter(c,-1,null,{place:beside(c,-1.4,-.43),mesh});
  let best=9;
  for(let i=0;i<30;i++){
    avatar.update(0,0,0,0,0,1/60);b.update(1/60);
    mesh.updateMatrixWorld(true);
    const leaf=b.doors.tray.children.find(o=>o.isGroup&&o.children[0]?.isGroup)?.children[0];
    if(!leaf||leaf.rotation.y>-.15)continue;
    // The free edge of the door at handle height.
    const edge=new T.Vector3(0,.87,-.97).applyMatrix4(leaf.matrixWorld);
    best=Math.min(best,...[0,1].map(k=>hand(avatar,k).distanceTo(edge)));
  }
  assert.ok(best<.22,String(best));
});

test('the driver of a car in traffic gets out the other side and strolls off',()=>{
  const walkers=[],spawn=id=>{const w=createWalker(null,()=>false,undefined,undefined,id,false);walkers.push(w);return w};
  const {avatar,b}=setup({spawn}),c=car();
  b.stepOut(c,1);
  const [w]=walkers;
  assert.ok(w&&w.id!==avatar.id&&w.resident.drives);
  const far=()=>Math.hypot(w.root.position.x-c.x,w.root.position.z-c.z);
  let fastest=0,last=null;
  for(let i=0;i<60*9;i++){
    b.update(1/60,{x:0,z:0});
    const p=w.root.position.clone();
    if(last&&i>150)fastest=Math.max(fastest,p.distanceTo(last)*60);
    last=p;
  }
  assert.ok(far()>5,String(far()));
  // A stroll, never a flight.
  assert.ok(fastest<1.5,String(fastest));
  // Gone once the player is well away.
  b.update(1/60,{x:200,z:0});
  assert.equal(b.driver,null);
  const calm=setup({spawn,calm:true});
  calm.b.stepOut(c,1);
  assert.equal(walkers.length,1);
});

test('only the asked side of the bodywork is cut, on the door lines',()=>{
  const g=body().geometry,box={...frontDoor(0),y1:1.3,x:.5};
  const left=cutPanel(g,1,box),p=left.attributes.position,b=new T.Box3().setFromBufferAttribute(p);
  assert.ok(b.min.x>.45&&Math.abs(b.min.z-box.z0)<1e-5&&Math.abs(b.max.z-box.z1)<1e-5);
  assert.ok(Math.abs(b.min.y-box.y0)<1e-5&&Math.abs(b.max.y-box.y1)<1e-5);
  assert.equal(left.attributes.kind.count,p.count);
  const right=new T.Box3().setFromBufferAttribute(cutPanel(g,-1,box).attributes.position);
  assert.ok(right.max.x<-.45);
  // A model without the shared paint has no door to open.
  assert.equal(carDoors().open(new T.InstancedMesh(g,new T.MeshStandardMaterial(),1),1,.95,.5,frontDoor(0)),null);
});
