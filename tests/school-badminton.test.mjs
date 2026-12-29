import {walkFloor} from '../school-walk.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {makeBadminton,hallViews} from '../school-badminton.js';
import {makeSchoolRoom} from '../school-room.js';
import {Raycaster,Vector3} from '../lib/three.module.min.js';

W.setData(data);
const shell=W.pts(W.D.buildings[5773][4]);
const inside=(x,z)=>W.inside(shell,x,z);
const close=(a,b)=>Math.abs(a-b)<.00015;

function room(compact){
  // Exercise the same room builder as the viewer without needing a WebGL context.
  const doc=globalThis.document;
  const gradient={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>gradient,
    createRadialGradient:()=>gradient},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  try{return makeSchoolRoom(makeBadminton,compact)}
  finally{if(doc)globalThis.document=doc;else delete globalThis.document}
}

for(const compact of [true,false])test('the hall fits inside 5773 and releases all its private batches, compact='+compact,()=>{
  const {scene,dispose}=room(compact),meshes=scene.children.filter(o=>o.isMesh);
  let tris=0,pixels=0,dropped=0,unmapped=0;
  assert.ok(meshes.length<=9&&meshes.length>=5);
  for(const {geometry:g,material:m} of meshes){
    g.addEventListener('dispose',()=>dropped++);
    if(m.map){
      pixels+=m.map.image.width*m.map.image.height;
      m.map.addEventListener('dispose',()=>unmapped++);
    }
    const b=g.boundingBox;
    assert.ok(b.min.y>=34.39&&b.max.y<=48.51);
    for(const p of [b.min,b.max])assert.ok(inside(p.x,p.z));
    for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite));
    tris+=g.index.count/3;
  }
  assert.ok(pixels*4<1024*1024&&tris<=44376);
  // From the tramline, the pale wall above the flags' end bays
  // overhangs the service doors. Check both returns and ceiling runs.
  const ray=new Raycaster(),front=new Vector3(0,0,1),up=new Vector3(0,1,0);
  function hit(x,h,z,dir=front){
    ray.set(new Vector3(299.8+x,34.4+h,-376.6+z),dir);
    return ray.intersectObjects(meshes,false)[0].point;
  }
  const wall=hit(0,5.2,16).z,doors=hit(0,1.5,16).z;
  assert.ok(doors-wall>.8&&doors-wall<1.2);
  assert.ok(close(hit(0,1.8,19.25,up).y,37.41));
  for(const side of [-1,1]){
    const pier=hit(3.41*side,1.7,16).z;
    assert.ok(pier<wall&&wall-pier<.25);
    assert.ok(close(hit(5.76*side,7.1,1,up).y,45.46));
  }
  const net=meshes.find(m=>m.material.transparent).geometry;
  // Eight segments meet at the low point of each hanging net.
  const positions=net.attributes.position;
  assert.equal(positions.count,10*8*4);
  for(let i=0;i<positions.count;i+=32){
    assert.ok(close(positions.getX(i+29)-positions.getX(i),6.1));
    assert.ok(close(positions.getY(i+3),34.4+1.55-.035));
    assert.ok(close(positions.getY(i+19),34.4+1.524-.035));
  }
  const floor=meshes.find(m=>m.material.map?.image.width===512).geometry.boundingBox;
  assert.ok(close((floor.max.x-floor.min.x)*(floor.max.z-floor.min.z),2000));
  assert.equal(hallViews.length,8);
  for(const [x,y,z,yaw,pitch,fov] of hallViews){
    assert.ok(inside(x,z)&&x>floor.min.x&&x<floor.max.x&&z>floor.min.z&&z<floor.max.z);
    assert.ok(y>35.95&&y<36.3&&Number.isFinite(yaw+pitch+fov));
    for(let i=0;i<positions.count;i+=32){
      const u=Math.max(positions.getX(i)-x,x-positions.getX(i+29),0);
      assert.ok(Math.hypot(u,z-positions.getZ(i))>.8);
    }
  }
  dispose();
  assert.equal(scene.children.length,0);
  assert.equal(dropped,meshes.length);
  assert.equal(unmapped,4);
});

test('parked baskets and lime seats leave the back lines and north-south route walkable',()=>{
  const {scene,dispose}=room(true);
  const meshes=scene.children.filter(o=>o.isMesh);
  const floor=walkFloor(meshes,34.4);
  for(const x of [289.97,309.63]){
    assert.ok(!floor.safe(x,-357.59));
    const basket=meshes.find(m=>m.material.isMeshPhongMaterial).geometry.attributes.position;
    let rim=0;
    for(let i=0;i<basket.count;i++){
      const d=Math.hypot(x-basket.getX(i),-359.46-basket.getZ(i));
      if(d>.208&&d<.243&&Math.abs(basket.getY(i)-37.45)<.019)rim++;
    }
    assert.ok(rim>180);
  }
  for(let x=277;x<322;x+=.1)assert.ok(floor.safe(x,-360));
  for(let i=0;i<6;i++)assert.ok(!floor.safe(280.91+.545*i,-357.56));
  for(const [x,,z] of hallViews.slice(6))assert.ok(floor.safe(x,z));
  dispose();
});
