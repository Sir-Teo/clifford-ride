import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {schoolScooterBays} from '../school-scooter-bays.js';

W.setData(data);W.prepRoads();
const inBay=(x,z)=>x>246.575&&x<251.64&&(z> -104.96&&z< -102.1||z> -96.06&&z< -93.2);

test('the two scooter groups occupy only the empty halves of the grass-block bays',()=>{
  const walls=[],buffers={},wheels=[];
  const V=(...p)=>new T.Vector3(...p);
  const at=(x,y,z,ry,rx,rz,scale=[1,1,1])=>new T.Matrix4().compose(V(x,y,z),
    new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),V(...scale));
  const check=({x,y,z})=>{
    assert.ok(inBay(x,z),'outside the pavers at '+[x,z]);
    assert.ok(Number.isFinite(y));
  };
  const put=(mat,g,m)=>{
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
    beam:(mat,a,b)=>{check(a);check(b);assert.ok(a.distanceTo(b)>.001)},
    buf:m=>buffers[m]??=new W.Buf()});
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
});
