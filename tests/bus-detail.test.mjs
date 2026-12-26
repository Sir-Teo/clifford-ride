import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../lib/three.module.min.js';
import {busTrim,busWheel} from '../bus-detail.js';

// Use the same coordinates as busModel, without needing a DOM or a GPU.
const M=(x,y,z,rx=0,ry=0,rz=0)=>new T.Matrix4()
  .makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z);
const axles=[-3.1,3],radius=.49,arch=.58,angle=Math.asin((radius-.42)/arch);
const K=[];
busTrim(K,M,axles,radius,arch,angle);
const bounds=([g,m])=>new T.Box3().setFromBufferAttribute(g.attributes.position).applyMatrix4(m);

test('the body trim clears both door openings and has paired wing mirrors',()=>{
  const fixed=K.map(bounds);
  const belt=fixed.filter(b=>b.max.x< -1.24&&b.min.y>1.4&&b.max.y<1.5);
  assert.ok(belt.length>=2);
  for(const b of belt)for(const x of [736,1736]){
    const z=u=>10.6*(u/2048-.5);
    assert.ok(b.max.z<=z(x)||b.min.z>=z(x+220));
  }
  for(const s of [-1,1]){
    const mirrors=fixed.filter(b=>b.min.z>5&&b.min.y>1.96&&b.max.y<2.5&&s*b.min.x>1.31);
    assert.ok(mirrors.length>=3);
    for(const b of mirrors)assert.ok(b.min.x> -1.65&&b.max.x<1.65);
  }
});

test('liners meet the painted sill at every segment and shield the opposite wheel',()=>{
  const wells=K.filter(([g])=>g.type==='CylinderGeometry');
  assert.equal(wells.length,4);
  for(const part of wells){
    const [g,m]=part,b=bounds(part);
    const z=b.min.z<0?axles[0]:axles[1];
    for(let j=0;j<=14;j++){
      const a=-angle+(Math.PI+2*angle)*j/14;
      const p=new T.Vector3(Math.sign(b.min.x)*1.25,radius+arch*Math.sin(a),z-arch*Math.cos(a));
      const pos=g.attributes.position;
      assert.ok(Array.from({length:pos.count},(_,i)=>new T.Vector3().fromBufferAttribute(pos,i)
        .applyMatrix4(m).distanceTo(p)).some(d=>d<1e-5));
    }
  }
});

test('wheel hardware stays inside the tyre radius and presents its outward face',()=>{
  for(const z of axles)for(const s of [-1,1]){
    const wheel=[];
    busWheel(wheel,M,s,z,radius);
    for(const [g,m] of wheel){
      const p=g.attributes.position;
      for(let j=0;j<p.count;j++){
        const v=new T.Vector3().fromBufferAttribute(p,j).applyMatrix4(m);
        assert.ok(Math.hypot(v.y-radius,v.z-z)<=radius+.00001);
        assert.ok(s*v.x>.89&&s*v.x<1.26);
      }
      if(g.type==='CircleGeometry'){
        const n=new T.Vector3().fromBufferAttribute(g.attributes.normal,0).transformDirection(m);
        assert.ok(s*n.x>.999);
      }
    }
  }
});
