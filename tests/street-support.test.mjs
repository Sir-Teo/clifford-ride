import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {clearFindSlots,fitStreetScenes} from '../finds.js';
import {poseParkedCars} from '../parking-pose.js';

const prop=(x,y,z,a)=>({x,z,home:[x,y,z,a],m:new T.Object3D()});
test('the tyre pass fits street finds on paving, bare ground and an elevated deck',()=>{
  const scene=new T.Scene(),lane=new T.MeshBasicMaterial();
  const g=new T.BufferGeometry().setFromPoints([new T.Vector3(-8,.07,-8),
    new T.Vector3(-8,.23,8),new T.Vector3(8,.39,-8)]).setIndex([0,1,2]);
  scene.add(new T.Mesh(g,lane));
  const ground=()=>0,bench=prop(-4,0,-4,.45),bag=prop(10,.25,10,1),pier=prop(-5,3,-5,0);
  pier.m.position.set(-5,3,-5);
  const parked={a:[{x:4,z:4,s:0,axles:{front:1,rear:-1,half:.7}}],m:new T.Matrix4().makeTranslation(4,1,4).elements};
  let passes=0;
  fitStreetScenes([bench,bag,pier,{t:2}],ground,points=>{
    passes++;
    return poseParkedCars(parked,[],scene,{lane},ground,null,false,points);
  });
  assert.equal(passes,1);
  assert.equal(parked.m[13],0);
  assert.ok(Math.abs(bench.home[1]-.193)<1e-6);
  assert.equal(bench.m.position.y,bench.home[1]);
  const normal=new T.Vector3(0,1,0).applyQuaternion(bench.m.quaternion);
  assert.ok(normal.distanceTo(new T.Vector3(-.02,1,-.01).normalize())<.00001);
  assert.equal(bag.home[1],.003);
  assert.equal(pier.m.position.y,3);
});

test('a kerb edge does not rotate a table onto its side',()=>{
  const table=prop(0,0,0,0);
  fitStreetScenes([table],()=>0,points=>points.map(({x})=>x>=0?.15:0));
  assert.equal(table.m.position.y,.153);
  assert.equal(table.m.rotation.z,0);
});

test('the two mahjong games keep their saved entries and clear both road edges',async()=>{
  const {entryApron}=await import('../qingyi-entry.js');
  const {tenthLift,tenthAxis}=await import('../luyi-streets.js');
  const a=prop(-.629,0,-213.387,0),b=prop(-318.216,0,56.04,0);
  Object.assign(a,{id:'smahjongGone for tea',R:8.5});
  Object.assign(b,{id:'smahjongOne short',R:8.5});
  assert.ok(tenthLift(a.x,a.z)&&entryApron(b.x,b.z));
  clearFindSlots([a,b],()=>0);
  for(const x of [-1,0,1])for(const z of [-1,0,1]){
    assert.ok(!tenthLift(a.x+x,a.z+z));
    assert.ok(!entryApron(b.x+x,b.z+z));
  }
  assert.ok(Math.abs(a.z-tenthAxis(a.x))<a.R);
  assert.ok(Math.abs(b.x+316)<b.R);
  assert.equal(a.id,'smahjongGone for tea');
  assert.equal(b.id,'smahjongOne short');
});
