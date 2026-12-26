import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import source from '../data/world.json' with {type:'json'};
import {fuyiPart,fuyiBlocked,fuyiLift,makeFuyi} from '../fuyi.js';

W.setData(source);
W.prepRoads();
const {buildings}=W.D;
const tops=[1710,1713].map(fuyi=>({p:W.pts(buildings[fuyi][4]),fuyi}));
const meshes={},parts=[],walls=[],baskets=[];
const plants=makeFuyi({...W,tops,
  buf:m=>meshes[m]??=new W.Buf(),
  box:(m,x,y,z,w,h,d,c,a=0,pitch=0)=>parts.push({x,y,z,w,h,d,a,pitch}),
  solid:(x,z,w,d,a)=>walls.push({x,z,w,d,a}),
  cyl:(m,x,y,z,r,h)=>baskets.push({x,y,z,r,h})
});

test('the Fuyi shop row binds only to the two retail outlines from the source map',()=>{
  assert.ok(W.D.fuyi);
  assert.deepEqual(buildings.map((b,i)=>fuyiPart(i,b)).filter(Boolean),[1710,1713]);
  assert.deepEqual(makeFuyi({tops:[]}),[]);
  for(const i of [1710,1713]){
    const b=buildings[i];
    assert.equal(fuyiPart(i,b.with(1,4)),undefined);
    assert.equal(fuyiPart(i,b.with(4,b[4].with(2,b[4][2]+1))),undefined);
    assert.equal(fuyiPart(i,b.with(3,'?')),undefined);
  }
});

test('39 lease signs span two rows, with shuttered stalls and 11 pairs of perpendicular signs',()=>{
  const signs=meshes.fuyiSign,normal=i=>signs.N[i*4];
  assert.equal(meshes.streetWindow.nv+meshes.fuyiDisplay.nv,34*4);
  assert.equal(meshes.fuyiShutter.nv,5*4);
  const units=new Set();
  let blades=0;
  for(let i=0;i<signs.nv;i+=4){
    const [l,b,r,,u,t]=signs.U.slice(2*i,2*i+6);
    assert.ok(l>0&&r<1&&b>0&&t<1&&l<r&&u===r&&b<t);
    if(normal(i)>123)units.add(Math.floor(5*l)+(7-Math.floor(8*b))*5);
    else blades++;
  }
  assert.equal(blades,22);
  assert.deepEqual([...units].sort((a,b)=>a-b),Array.from({length:39},(_,i)=>i));
  assert.equal(new Set(baskets.map(t=>t.z)).size,3);
  assert.ok(baskets.every(t=>Math.abs(t.z+674.7)<1.15&&t.r>0&&t.h>0));
});

test('flower buckets, fruit crates and hanging menus each have their own display texture',()=>{
  const {U,nv}=meshes.fuyiMerch;
  const counts=new Array(8).fill(0);
  for(let i=0;i<nv;i+=4){
    const [l,b,r,,u,t]=U.slice(2*i,2*i+6);
    assert.ok(l>0&&r<1&&b>0&&t<1&&l<r&&u===r&&b<t);
    counts[Math.floor(4*l)+(1-Math.floor(2*b))*4]++;
  }
  assert.deepEqual(counts,[2,4,2,2,6,6,6,6]);
  assert.equal(walls.filter(w=>w.w===2.02).length,3);
});

test('the cover and counter leave the pavement open along road 649',()=>{
  assert.equal(walls.length,26);
  for(const part of parts)assert.ok(part.h>0&&Number.isFinite(part.y)&&Number.isFinite(part.pitch));
  for(const {x,z,w,d,a} of parts.concat(walls)){
    assert.ok(w>0&&d>0);
    for(const i of [-w/2,w/2])for(const j of [-d/2,d/2]){
      const X=x+Math.cos(a)*i+Math.sin(a)*j,Z=z-Math.sin(a)*i+Math.cos(a)*j;
      assert.ok(W.roadGap(X,Z)>.68);
    }
  }
  for(const {x,z} of walls){
    assert.ok(fuyiLift(x,z)>.2&&W.roadGap(x,z)>3);
  }
  const removed=W.D.items.filter(([x,z,k])=>fuyiBlocked({x:x/10,z:z/10,k}));
  assert.ok(removed.length&&removed.every(t=>t[2]<3));
  for(const t of plants){
    assert.ok(W.roadGap(t.x,t.z)>2&&fuyiLift(t.x,t.z)>.2);
    assert.ok(!tops.some(({p})=>W.inside(p,t.x,t.z)));
    assert.ok(walls.every(p=>Math.hypot(t.x-p.x,t.z-p.z)>1.6));
  }
  assert.ok(plants.some(t=>t.k===0)&&plants.some(t=>t.k===2));
});

test('terrain following pavement and roof shells have finite, nondegenerate outward faces',()=>{
  for(const [material,{P,U,N,I,ni,nv}] of Object.entries(meshes)){
    assert.ok(P.subarray(0,nv*3).every(Number.isFinite));
    assert.ok(U.subarray(0,nv*2).every(Number.isFinite));
    for(let j=0;j<ni;j+=3){
      const [a,b,c]=I.subarray(j,j+3);
      const [x,y,z]=[0,1,2].map(i=>P[b*3+i]-P[a*3+i]);
      const [u,v,w]=[0,1,2].map(i=>P[c*3+i]-P[a*3+i]);
      assert.ok(N[a*4]*(y*w-z*v)+N[a*4+1]*(z*u-x*w)+N[a*4+2]*(x*v-y*u)>0);
      if(material==='pave'){
        const [X,Y,Z]=[0,1,2].map(i=>(P[3*a+i]+P[3*b+i]+P[3*c+i])/3);
        assert.equal(fuyiLift(X,Z),.23);
        assert.ok(Math.abs(Y-W.ground(X,Z)-.23)<.019);
      }
    }
  }
  for(const [x,z] of [[-506,-500],[-502.8,-612],[-504,-689]])assert.equal(fuyiLift(x,z),.23);
  for(const [x,z] of [[-496,-680],[-506,-450],[-510,-716]])assert.equal(fuyiLift(x,z),0);
});
