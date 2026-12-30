import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {westRail} from '../school-west-rail.js';
import {schoolPlant} from '../academy-front.js';

W.setData(data);
W.prepRoads();
const solid=[],sign=[],rods=[],boxes=[],meshes=[],buffers={},V=(...p)=>new T.Vector3(...p);
const at=(x,y,z,ry,rx,rz,scale=[1,1,1])=>new T.Matrix4().compose(V(x,y,z),
  new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),V(...scale));
westRail({...W,V,at,solid:(...p)=>solid.push(p),sign:(...p)=>sign.push(p),
  box:(...p)=>boxes.push(p),beam:(...p)=>rods.push(p),cyl:()=>{},
  buf:m=>buffers[m]??=new W.Buf(),put:(mat,g,m)=>meshes.push({g,m})},-265,-197);

test('sixteen paired iron panels follow the full rise behind the parking row',()=>{
  const base=rods.filter(([mat,a,b,w])=>mat==='white'&&w===.301&&b.z>a.z);
  const bars=boxes.filter(([mat,x,y,z,w,h])=>mat==='metal'&&x===253.25&&h>1.7);
  const discs=meshes.filter(({g,m})=>g.parameters.radiusTop===.14&&m.elements[12]>252);
  assert.equal(base.length,16);
  assert.equal(discs.length,17);
  for(const [i,[,a,b]] of base.entries()){
    assert.equal(a.z,-265+4.25*i);
    assert.equal(b.z,a.z+4.25);
    for(const v of [a,b])assert.ok(Math.abs(v.y-W.ground(v.x,v.z)-.106)<1e-6);
    const picks=bars.filter(([,,y,z])=>z>a.z&&z<b.z);
    assert.equal(picks.length,i===4||i===5?20:22);
    for(const [,x,y,z] of picks)assert.ok(Math.abs(y-W.ground(x,z)-.425)<.02);
  }
  for(const [x,z,k] of data.items)if(k===0&&x>=2530&&z> -2650&&z< -1970){
    const tree={x:x/10,z:z/10,k};
    schoolPlant(tree);
    assert.ok(tree.x>=254);
  }
});

test('tyres rest on the sloping blocks and the frame clears the front mudguard',()=>{
  const tyres=meshes.filter(({g})=>g.type==='TorusGeometry'&&g.parameters.tube===.024);
  assert.equal(tyres.length,2);
  for(const {g,m} of tyres){
    let min=Infinity;
    for(let i=0;i<g.attributes.position.count;i++){
      const {x,y,z}=V().fromBufferAttribute(g.attributes.position,i).applyMatrix4(m);
      assert.ok(x>246.575&&x<251.64&&z> -240.6&&z< -237.74);
      min=Math.min(min,y-W.ground(x,z)-.143);
    }
    assert.ok(Math.abs(min)<.003);
  }
  const [,a,b,w]=rods.find(([mat,a,b,w])=>w===.049&&a.x<250);
  const front=V().setFromMatrixPosition(tyres[1].m);
  const nearest=new T.Line3(a,b).closestPointToPoint(front,true,V());
  assert.ok(nearest.distanceTo(front)>.257+.0065+w/2);
});

test('the 20 faces the northbound lane and both footways pass all the new objects',()=>{
  assert.equal(sign.length,1);
  const [[,x,y,z,yaw,w,h,opts]]=sign;
  assert.ok(x>246.6&&x<247.1&&z> -216.64&&z< -213.16);
  assert.ok(w===h&&y-h/2>W.ground(x,z)+1.8&&Math.sin(yaw)<0&&Math.cos(yaw)>.93);
  const text=[],noop=()=>{};
  opts.draw({fillText:t=>text.push(t),beginPath:noop,arc:noop,scale:noop,fill:noop},100,100);
  assert.deepEqual(text,['20']);
  const clear=(x,z)=>solid.every(([u,v,w,d])=>Math.abs(x-u)>w/2+.35||Math.abs(z-v)>d/2+.35);
  for(let z=-264;z<=-198;z+=.1)assert.ok(clear(245.89,z)&&clear(252.33,z));
  const yawStart=99*Math.PI/180;
  for(let d=0;d<=.9;d+=.05)assert.ok(clear(245.89+Math.sin(yawStart)*d,-239.7-Math.cos(yawStart)*d));
  assert.ok(!clear(248.76,-239.09)&&!clear(247.01,-221.98));
  assert.ok(!clear(253.25,-231)&&!clear(252,-265)&&!clear(252,-197));
});

test('only the two coach spans have open eight-spoke cells within the old stud budget',()=>{
  const {P,I,ni}=buffers.metal;
  const triangles=[];
  for(let k=0;k<ni;k+=3){
    const t=Array.from(I.subarray(k,k+3),i=>V().fromArray(P,i*3));
    if(t.every(v=>v.x===253.25))triangles.push(t);
  }
  // Each of the four leaves lost ten stud boxes and one picket.
  assert.ok(triangles.length<=4*11*12);
  const leaves=rods.filter(([mat,a,b,w])=>mat==='metal'&&w===.064&&
    a.z>=-248&&b.z<=-239.5&&a.y-W.ground(a.x,a.z)>2);
  assert.equal(leaves.length,4);
  const hit=new T.Vector3(),ray=new T.Ray(V(),V(1,0,0));
  for(const [,a,b] of leaves)for(let j=1;j<9;j+=2){
    const centre=a.clone().lerp(b,(j+.5)/9);
    centre.y-=.117;
    centre.x-=1;
    const metal=(angle,r)=>{
      ray.origin.copy(centre);
      ray.origin.y+=r*Math.cos(angle);
      ray.origin.z+=r*Math.sin(angle);
      return triangles.some(t=>ray.intersectTriangle(...t,false,hit));
    };
    assert.ok(!metal(0,0));
    for(let k=0;k<8;k++){
      const a=k*Math.PI/4+.01;
      assert.ok(metal(a,.028));
      assert.ok(metal(a,.074));
      assert.ok(!metal(a+Math.PI/8,.074));
    }
  }
});
