import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {schoolScooterBays} from '../school-scooter-bays.js';

W.setData(data);W.prepRoads();
const inBay=(x,z)=>x>246.575&&x<251.64&&(z> -104.96&&z< -102.1||z> -96.06&&z< -93.2);

test('the two scooter groups occupy only the empty halves of the grass-block bays',()=>{
  const walls=[],buffers={},wheels=[],parts=new Set();
  let triangles=0;
  const V=(...p)=>new T.Vector3(...p);
  const at=(x,y,z,ry,rx,rz,scale=[1,1,1])=>new T.Matrix4().compose(V(x,y,z),
    new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),V(...scale));
  const check=({x,y,z})=>{
    assert.ok(inBay(x,z),'outside the pavers at '+[x,z]);
    assert.ok(Number.isFinite(y));
  };
  const put=(mat,g,m)=>{
    if(g.type!=='BoxGeometry')parts.add(g);
    triangles+=g.index.count/3;
    let gap=Infinity;
    for(let i=0;i<g.attributes.position.count;i++){
      const point=V().fromBufferAttribute(g.attributes.position,i).applyMatrix4(m);
      check(point);
      const {x,y,z}=point;
      gap=Math.min(gap,y-W.ground(x,z)-.143);
    }
    if(g.type==='TorusGeometry'&&g.parameters.tube>.02)wheels.push(gap);
  };
  schoolScooterBays({...W,V,at,put,solid:(...args)=>walls.push(args),
    box:(mat,x,y,z,w,h,d,col,ry)=>put(mat,new T.BoxGeometry(w,h,d),at(x,y+h/2,z,ry,0,0)),
    beam:(mat,a,b)=>{triangles+=12;check(a);check(b);assert.ok(a.distanceTo(b)>.001)},
    buf:m=>buffers[m]??=new W.Buf()});
  assert.ok(parts.size<=7,'reuse wheel, hub and lamp geometry');
  for(const b of Object.values(buffers))triangles+=b.ni/3;
  assert.ok(triangles<=22400,'scooter bay triangles '+triangles);
  assert.equal(walls.length,8);
  for(const [x,z,w,d] of walls){
    assert.ok(inBay(x-w/2,z-d/2)&&inBay(x+w/2,z+d/2));
    assert.ok(x-w/2>245.8+.7+.25);
  }
  assert.equal(wheels.length,16);
  for(const gap of wheels)assert.ok(Math.abs(gap)<.003,'floating or sunken tyre at '+gap);
  for(const mat of ['white','metal','hedge']){
    const {P,N,nv}=buffers[mat];
    assert.ok(nv>0);
    for(let i=0;i<nv;i++){
      const p=V().fromArray(P,i*3);
      assert.ok(Math.hypot(...N.subarray(i*4,i*4+3))>124);
      if(mat==='hedge')assert.ok(p.x>253.25);
      else check(p);
      if(mat==='white')assert.ok(p.y-W.ground(p.x,p.z)>1.58);
    }
  }
  // Each sunlit panel faces up, its darker lining faces down. Verify
  // the actual indices as well as the normals sent to the shader.
  const {I,P,N,C,ni}=buffers.white;
  assert.equal(ni,8*2*2*6);
  const point=i=>V().fromArray(P,3*I[i]);
  for(let i=0;i<ni;i+=3){
    const a=point(i),face=point(i+1).sub(a).cross(point(i+2).sub(a)).normalize();
    const j=4*I[i],n=V().fromArray(N,j).normalize();
    assert.ok(face.dot(n)>.999);
    if(i%12<6){
      assert.ok(face.y>0);
      assert.ok(C[j+2]>C[4*I[i+6]+2]);
    }else assert.ok(face.y<0);
  }
});
