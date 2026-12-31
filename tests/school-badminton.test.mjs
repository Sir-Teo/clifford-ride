import {walkFloor} from '../school-walk.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {makeBadminton,hallViews} from '../school-badminton.js';
import {makeSchoolRoom} from '../school-room.js';
import {Box3,Raycaster,Triangle,Vector3} from '../lib/three.module.min.js';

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
  assert.ok(pixels*4<1024*1024&&tris<38250);
  // From the tramline, the pale wall above the flags' end bays
  // overhangs the service doors. Check both returns and ceiling runs.
  const ray=new Raycaster(),front=new Vector3(0,0,1),up=new Vector3(0,1,0);
  function hit(x,h,z,dir=front){
    ray.set(new Vector3(299.8+x,34.4+h,-376.6+z),dir);
    return ray.intersectObjects(meshes,false)[0].point;
  }
  // Sight towards the glass, upright, transom and joint in each bay.
  const north=new Vector3(0,0,-1);
  for(const x of [-11.65,0,11.65]){
    const depth=(u,y)=>hit(x+u,y,-18,north).z+396.6;
    assert.ok(close(depth(.18,1.31),.2115));
    assert.ok(close(depth(0,1.31),.261));
    for(const a of [.31,.69]){
      const h=.92+a*2.32+.02;
      assert.ok(close(depth(.18,h),.272));
      assert.ok(close(depth(0,h),.275));
    }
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
  // Both faces of the folded tape must cover the mesh right up to
  // the segment joints. The old horizontal bars left gaps at the ends.
  for(let i=0;i<32;i+=4){
    const a=new Vector3().fromBufferAttribute(positions,i+3);
    const b=new Vector3().fromBufferAttribute(positions,i+2);
    for(const t of [.08,.92]){
      const p=a.clone().lerp(b,t);
      for(const side of [-1,1]){
        ray.set(new Vector3(p.x,p.y+.001,p.z+.05*side),new Vector3(0,0,-side));
        assert.ok(close(ray.intersectObjects(meshes,false)[0]?.distance,.044));
      }
      ray.set(new Vector3(p.x,p.y+.05,p.z),new Vector3(0,-1,0));
      assert.ok(close(ray.intersectObjects(meshes,false)[0]?.distance,.015));
    }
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

test('open truss ends and selected lamp caps leave the next fitting intact',()=>{
  const {scene,dispose}=makeSchoolRoom(W=>{
    W.beam('metal',W.V(1,2,3),W.V(4,5,6),.1,.1,'#fff',true);
    for(let caps=0;caps<4;caps++)W.cyl('metal',caps,0,0,.1,1,'#fff',6,.1,caps);
    W.box('metal',5,0,0,.3,1,.3,'#fff');
  },true);
  try{
    const g=scene.children.find(m=>m.isMesh).geometry,{uv,position:p,normal}=g.attributes;
    assert.equal(g.index.count/3,8+12+18+18+24+12);
    assert.equal(p.count,16+12+19+19+26+24);
    assert.equal(uv.count,p.count);
    // Corner highlights belong to the four beam faces and six box
    // faces only. No spill into either ring of the first cylinder.
    for(let i=0;i<p.count;i++){
      const corner=i<16||i>=p.count-24;
      assert.equal(uv.getX(i),Number(corner&&(i%4===1||i%4===2)));
      assert.equal(uv.getY(i),Number(corner&&i%4>=2));
    }
    const caps=[0,0,0,0];
    for(let i=16;i<p.count-24;i++){
      const n=normal.getY(i);
      if(n)caps[Math.round(p.getX(i))]|=n>0?2:1;
    }
    assert.deepEqual(caps,[0,1,2,3]);
    const face=new Triangle();
    for(let j=0;j<g.index.count;j+=3){
      const [a,b,c]=g.index.array.subarray(j,j+3);
      face.setFromAttributeAndIndices(p,a,b,c);
      assert.ok(face.getNormal(new Vector3()).dot(new Vector3().fromBufferAttribute(normal,a))>.8);
    }
  }finally{dispose()}
});

for(const compact of [true,false])test('the west landing opens onto the north courts only, compact='+compact,()=>{
  const {scene,dispose}=room(compact);
  try{
    const meshes=scene.children.filter(o=>o.isMesh),floor=walkFloor(meshes,34.4);
    const z=-391.77,seam=274.8;
    // Check the entire doorway, including the backs of one-sided
    // surfaces. Only the low doormat may rise above court level.
    const gap=new Box3(new Vector3(274.4,34.425,z-.974),new Vector3(276.48,36.662,z+.974));
    const t=new Triangle();
    for(const {geometry:g} of meshes){
      if(!gap.intersectsBox(g.boundingBox))continue;
      const i=g.index.array,p=g.attributes.position;
      for(let k=0;k<i.length;k+=3){
        t.setFromAttributeAndIndices(p,i[k],i[k+1],i[k+2]);
        assert.ok(!gap.intersectsTriangle(t));
      }
    }
    const ray=new Raycaster();
    const dist=(x,y,z,a,b,c)=>{
      ray.set(new Vector3(x,34.4+y,z),new Vector3(a,b,c));
      return ray.intersectObjects(meshes,false)[0]?.distance;
    };
    for(const s of [-1,1]){
      assert.ok(close(dist(275.75,1.48,z,0,0,s),.975));
      assert.ok(close(dist(275.75,.79,z,0,0,s),.98));
      for(const h of [.067,1.6,2.244]){
        assert.ok(dist(274.49,h,z+.964*s,1,0,0)>48);
        assert.ok(dist(277,h,z+.964*s,-1,0,0)==null);
      }
    }
    assert.ok(close(dist(275.19,0,z,0,1,0),2.263));
    assert.ok(dist(273.46,1.6,z,1,0,0)>49);
    assert.equal(dist(277,1.6,z,-1,0,0),undefined);
    for(const s of [-1,0,1]){
      const p={x:seam,z:z+.7*s};
      for(let x=seam;x<283;x+=.03)assert.ok(floor.clear(x,z+.855*s));
      for(const dir of [1,-1]){
        for(let i=0;i<2;i++)assert.ok(floor.move(p,4.1*dir,0));
        assert.ok(close(p.x,dir>0?seam+8.2:seam));
      }
    }
    // A closed pair stands opposite and two more flank the south courts.
    for(const [x,v,a] of [[277,-361.43,-1],[322,-361.43,1],[322,z,1]]){
      assert.ok(close(dist(x,.74,v+.516,a,0,0),a*(299.8+a*24.49-x)));
      const p={x,z:v+.516};
      floor.move(p,4*a,0);
      assert.ok(Math.abs(p.x-299.8)<24.49);
    }
  }finally{dispose()}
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
