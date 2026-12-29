import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene,Matrix4,Vector3,Box3} from '../lib/three.module.min.js';
import {upperWestY} from '../academy-site.js';
import {busBays,busContact} from '../school-buses.js';
import {yardFleet} from '../school-yard-fleet.js';

const detail='Clifford school buses · 2022',single='Clifford school bus · 2019';
const distant='School bus roofs';
const eye=(dx=0,dy=0,dz=0)=>new Vector3(268+dx,upperWestY+dy,-242+dz);

function yard(){
  const scene=new Scene(),show=yardFleet(scene);
  function check(name,camera,photo='',graduation=false){
    show(camera,photo,graduation);
    const visible=scene.children.filter(m=>m.visible);
    assert.deepEqual(visible.map(m=>m.name),name?[name]:[]);
    return visible[0];
  }
  return {check,scene};
}

test('the ordinary yard loads lazily and keeps its previous detail between 151 m and 174 m',()=>{
  const {scene,check}=yard();
  check(null,eye(1600));
  assert.equal(scene.children.length,0);
  const far=check(distant,eye(1599));
  assert.equal(scene.children.length,1);
  assert.equal(check(distant,eye(151)),far);
  const near=check(detail,eye(150.9));
  assert.equal(check(detail,eye(0,173.9)),near);
  assert.equal(check(distant,eye(0,174)),far);
  // Both coordinates are less than 151 m, but the combined distance is 156 m.
  assert.equal(check(distant,eye(120,0,100)),far);
  assert.equal(check(detail,eye(0,1.6,0)),near);
  assert.equal(check(distant,eye(0,0,-175)),far);
  check(null,eye(0,0,-1600));
  assert.equal(scene.children.length,2);
});

test('the distant yard covers all five bays in a single 300-triangle draw',()=>{
  const {check}=yard();
  const mesh=check(distant,eye(0,260));
  assert.ok(mesh.isInstancedMesh);
  assert.equal(mesh.count,25);
  assert.equal(mesh.geometry.index.count*mesh.count/3,300);
  const bounds=busBays.map(()=>new Box3()),pose=new Matrix4();
  mesh.geometry.computeBoundingBox();
  for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,pose);
    const box=mesh.geometry.boundingBox.clone().applyMatrix4(pose);
    const {x,z}=box.getCenter(new Vector3());
    const bay=busBays.findIndex(([u,v])=>Math.abs(u-x)<.001&&Math.abs(v-z)<1);
    assert.ok(bay>=0);
    bounds[bay].union(box);
  }
  for(const box of bounds){
    assert.ok(Math.abs(box.min.y-upperWestY)<.001);
    const {x,y,z}=box.getSize(new Vector3());
    assert.ok(x>2.4&&x<2.48&&y>3.2&&y<3.4&&z>11&&z<11.2);
  }
});

test('returning to the air preserves the graduation walk, while dated photos override either walk',()=>{
  const {scene,check}=yard(),ground=eye(0,1.6),air=eye(0,320);
  const near=check(detail,ground);
  const coach=check(single,ground,'#plaza2019');
  assert.equal(check(single,ground,'',true),coach);
  assert.equal(check(single,air,'',true),coach);
  check(null,ground,'#rise2019',true);
  assert.equal(check(detail,air,'#buses2022',true),near);
  assert.equal(check(single,air,'#plaza2019'),coach);
  check(null,ground,'#portico');
  const roofs=check(distant,air);
  assert.equal(check(single,air,'',true),coach);
  assert.equal(check(distant,air),roofs);
  assert.equal(check(detail,air,'#buses2022'),near);
  check(null,air,'#rise2019');
  assert.equal(check(distant,air),roofs);
  assert.equal(check(detail,ground),near);
  assert.equal(scene.children.length,3);
});

test('each walk blocks only the visible bodies and leaves space beside the mirrors',()=>{
  const {check}=yard(),pose=new Matrix4();
  for(const graduation of [true,false]){
    const {children:[bodies]}=check(graduation?single:detail,eye(),'',graduation);
    assert.equal(bodies.count,graduation?1:5);
    const blocked=(x,z)=>busContact(x,z,.285,graduation);
    for(let i=0;i<bodies.count;i++){
      bodies.getMatrixAt(i,pose);
      const {x,z}=new Vector3().setFromMatrixPosition(pose);
      assert.ok(blocked(x,z));
      assert.ok(!busContact(x,z,.285,!graduation));
      // A round walker can approach a bumper corner on the diagonal.
      assert.ok(blocked(x+1.43,z+5.79));
      assert.ok(!blocked(x+1.46,z+5.82));
      for(const s of [-1,1]){
        assert.ok(blocked(x+s*1.49,z));
        assert.ok(!blocked(x+s*1.57,z));
        assert.ok(blocked(x,z+s*5.85));
        assert.ok(!blocked(x,z+s*5.92));
      }
    }
  }
});
