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
  assert.equal(meshes.fuyiShutter.nv,8*4);
  const units=new Set(),hems=new Set();
  let blades=0;
  for(let i=0;i<signs.nv;i+=4){
    const [l,b,r,,u,t]=signs.U.slice(2*i,2*i+6);
    assert.ok(l>0&&r<1&&b>0&&t<1&&l<r&&u===r&&b<t);
    const id=Math.floor(5*l)+(7-Math.floor(8*b))*5;
    if(id===39){
      assert.ok(normal(i)>123&&t-b<.025);
      hems.add(Math.floor(32*b));
    }else if(normal(i)>123)units.add(id);
    else blades++;
  }
  assert.deepEqual([...hems].sort(),[0,1,2,3]);
  assert.equal(blades,22);
  assert.deepEqual([...units].sort((a,b)=>a-b),Array.from({length:39},(_,i)=>i));
  const steamers=baskets.filter(t=>t.r>.2),posts=baskets.filter(t=>t.r<.2);
  assert.equal(new Set(steamers.map(t=>t.z)).size,3);
  assert.ok(steamers.every(t=>Math.abs(t.z+732.84)<1.15&&t.h>0));
  assert.equal(new Set(posts.map(t=>t.z)).size,2);
  assert.ok(posts.every(t=>Math.abs(t.z+733.4)<1&&t.x>steamers[0].x+1));
});

test('flower buckets, fruit crates and hanging menus each have their own display texture',()=>{
  const {U,nv}=meshes.fuyiMerch;
  const counts=new Array(8).fill(0);
  for(let i=0;i<nv;i+=4){
    const [l,b,r,,u,t]=U.slice(2*i,2*i+6);
    assert.ok(l>0&&r<1&&b>0&&t<1&&l<r&&u===r&&b<t);
    counts[Math.floor(4*l)+(1-Math.floor(2*b))*4]++;
  }
  assert.deepEqual(counts,[3,6,3,5,6,6,6,6]);
  assert.equal(walls.filter(w=>w.w===2.02).length,3);
});

test('the cover and counter leave the pavement open along road 649',()=>{
  assert.equal(walls.length,29);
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

test('the shop scooters stay on the raised pavement and clear both hospital drives',()=>{
  const bikes=plants.filter(t=>t.k===5);
  assert.equal(bikes.length,9);
  assert.ok(bikes.some(t=>t.z<-691.5)&&bikes.some(t=>t.z>-691.5));
  for(const bike of bikes){
    const {x,z,s}=bike;
    assert.ok(Math.abs(Math.sin(s))<.2);
    for(const t of plants){
      if(t===bike)continue;
      assert.ok(Math.hypot(t.x-x,t.z-z)>2.1);
    }
    // Enclose the scan, including the mirror tips, and check the actual
    // two contact samples used by parking-pose.js against the pavement.
    for(const side of [-.395,0,.395])for(const span of [-.93,-.57,.662,.96]){
      const X=x+side*Math.cos(s)+span*Math.sin(s),Z=z-side*Math.sin(s)+span*Math.cos(s);
      assert.equal(fuyiLift(X,Z),.23);
      assert.ok(W.roadGap(X,Z)>2);
      assert.ok(Math.abs(Z+707.7)>3&&Math.abs(Z+678.9)>3);
      assert.ok(walls.every(t=>Math.hypot(t.x-X,t.z-Z)>1.15));
    }
    const {P,C,nv}=meshes.pave;
    let dark=Infinity;
    for(let i=0;i<nv;i++)if(Math.hypot(P[3*i]-x,P[3*i+2]-z)<.17)
      dark=Math.min(dark,C[4*i]/32768);
    assert.ok(dark<.14,'shadow under the scooter');
  }
  assert.ok(meshes.pave.nv<17000);
});

test('the paired metal curtains cover side windows and leave the door handles accessible',()=>{
  const {P,nv,C}=meshes.fuyiShutter;
  const pair=[];
  for(let i=0;i<nv;i+=4){
    const lo=P[i*3+5],hi=P[i*3+2];
    if(lo<-674||hi>-658)continue;
    pair.push([lo,hi,C[i*4],C[i*4+1]]);
    const handles=parts.filter(p=>p.w===.046&&p.h===.895&&p.z>=lo&&p.z<=hi);
    assert.equal(handles.length,0);
    assert.ok(hi-lo>2.5&&hi-lo<3.2);
  }
  assert.equal(pair.length,2);
  assert.ok(pair[0][3]>pair[0][2]&&pair[1][3]<pair[1][2]);
  assert.ok(Math.abs(pair[0][0]-pair[1][1])<.6);
});

test('the hospital driveways face low eaves, a restaurant, produce and a bakery in sequence',()=>{
  const {P,U,nv,N}=meshes.fuyiSign;
  const center=new Map();
  for(let i=0;i<nv;i+=4){
    if(N[i*4]<123)continue;
    const id=Math.floor(U[2*i]*5)+(7-Math.floor(U[2*i+1]*8))*5;
    center.set(id,(P[3*i+2]+P[3*i+5])*.5);
  }
  for(const [id,z] of [[28,-684.9],[29,-690.6],[30,-696.4],[35,-734.8]])
    assert.ok(Math.abs(center.get(id)-z)<.25);
  const {P:upper,nv:n}=meshes.storeUpper;
  for(let i=0;i<n;i++)assert.ok(upper[i*3+2]>-614);
  const roofs=parts.filter(t=>t.x<-504&&t.z>-760&&t.z<-617);
  for(const t of roofs)assert.ok(t.y+t.h-W.ground(t.x,t.z)<6.35,'no floating pipe clips');
  assert.equal(parts.filter(p=>p.w===.188&&p.h===.187).length,44);
  assert.ok(walls.some(p=>p.w===1.58&&Math.abs(p.z+708.33)<.05),'ice cream chest');
});

test('the red bakery trays fit the existing sill beside the fruit stall',()=>{
  const stack=parts.filter(p=>p.w===.542&&p.h===1.93);
  assert.equal(stack.length,1);
  const [t]=stack;
  assert.ok(Math.abs(t.z+693.8)<.3);
  const sill=parts.find(p=>p.h===.145&&Math.abs(p.z+696.4)<.25);
  assert.ok(Math.abs(t.y-sill.y-sill.h)<.001);
  assert.ok(Math.abs(t.z-sill.z)+t.w/2<sill.w/2);
  const depth=(t.x-sill.x)*Math.sin(t.a)+(t.z-sill.z)*Math.cos(t.a);
  assert.ok(depth+t.d/2<sill.d/2);
  assert.ok(parts.filter(p=>p.w===.046&&p.h===.895).every(p=>Math.abs(p.z-t.z)>1));
  assert.ok(W.inside(W.pts(source.estate[0]),t.x,t.z));
});
