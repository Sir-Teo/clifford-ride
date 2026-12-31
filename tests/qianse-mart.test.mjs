import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {qianseMart,martSite,martVerge,martFloor,onMartLink} from '../qianse-mart.js';
import {parkRoute} from '../park-walk.js';
import {roadIndex} from '../navigation.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data); W.prepRoads();
const buffers={},boxes=[],globes=[],cylinders=[],tops=[],solids=[],night=[],mats={},labels=[];
const noop=()=>{};
const g=new Proxy({
  createLinearGradient:()=>({addColorStop:noop}),
  fillText:s=>labels.push(s)
},{get:(t,k)=>t[k]??noop});
qianseMart({...W,cv:()=>[{},g],tx:()=>null,buf:k=>buffers[k]??=new W.Buf(),
  put:noop,V:(...p)=>p,at:noop,beam:noop,
  box:(...p)=>boxes.push(p),solid:(...p)=>solids.push(p),
  ball:(...p)=>globes.push(p),cyl:(...p)=>cylinders.push(p),tops,mats,night});

test('the 2017 shop faces 绿怡东路 and the park route runs behind it',()=>{
  const {x,z,length,depth}=martSite;
  assert.equal(tops.length,1);
  assert.equal(tops[0].floors,1);
  assert.deepEqual(tops[0].p,[[x,z],[x+depth,z],[x+depth,z+length],[x,z+length]]);
  assert.equal(solids.length,15);
  for(const [a,b,w,d] of solids){
    assert.ok(a-w/2>103.55);
    for(const [X,Z] of parkRoute)assert.ok(Math.abs(X-a)>w/2+1.2||Math.abs(Z-b)>d/2+1.2);
  }
  assert.ok(buffers.white.nv+buffers.martFront.nv<=1900);
  for(const b of Object.values(buffers)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  }
});
test('two window bays, a recessed door, five frosted globes and a parcel terminal',()=>{
  assert.equal(globes.length,5);
  assert.ok(globes[4][2]>globes[0][2]+.4);
  assert.equal(night.length,2);
  assert.ok(night.some(([m])=>m===mats.martGlass));
  assert.ok(labels.includes('便利店')&&labels.includes('PRIME MART'));
  assert.equal(buffers.martGlass.nv,11*4);
  const access=boxes.filter(([m,x,y,z,w,h,d,c])=>c==='#1d282d');
  assert.equal(access.length,1);
  assert.ok(access[0][3]>martSite.z+martSite.length);
  const doors=boxes.filter(([m,x,y,z,w,h,d])=>Math.abs(d-.395)<.001&&w===.06);
  assert.equal(doors.length,90);
});
test('side windows clear the tiles and face both walks, with a frame at each end',()=>{
  const {x,z,length}=martSite,{P,N,nv}=buffers.martGlass;
  for(const s of [-1,1]){
    const wall=s<0?z:z+length;
    let panes=0;
    for(let i=0;i<nv;i+=4){
      if(Math.abs(P[i*3+2]-wall)>.1)continue;
      assert.equal(N[i*4+2],127*s);
      assert.ok(Math.abs((P[i*3+2]-wall)*s-.027)<.0001);
      panes++;
    }
    assert.equal(panes,3);
    const frames=boxes.filter(([m,X,,Z,w,h])=>m==='metal'&&Math.abs(Z-wall)<.02&&h===2.2&&w===.043);
    assert.equal(frames.length,4);
    for(const [i,f] of frames.entries())assert.ok(Math.abs(f[1]-x-.28-i*1.12)<.0001);
  }
});

test('parked scooter row leaves the travel lane open and the tile roof clear of trunks',()=>{
  const {nearRoad}=roadIndex(W.roads);
  const items=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  const n=items.length;
  martVerge(items);
  assert.equal(items.length,n+5);
  for(const t of items.slice(n)){
    const {r,d}=nearRoad(t.x,t.z);
    assert.equal(t.k,5);assert.equal(r.i,580);
    // Check the whole oriented body, including the rear carrier.
    assert.ok(d>3.2);
    for(const u of [-.39,.39])for(const v of [-.97,.97]){
      const a=t.x+u*Math.cos(t.s)+v*Math.sin(t.s),b=t.z-u*Math.sin(t.s)+v*Math.cos(t.s);
      const edge=nearRoad(a,b);
      assert.ok(edge.r===r&&edge.d<r.w/2&&edge.d>3.46);
    }
  }
  for(const t of items)if(t.k<3)assert.ok(!W.inside(tops[0].p,t.x,t.z));
});

test('the two treads give access to the mat without crossing the door or machines',()=>{
  const {x,z}=martSite;
  const y=W.ground(x,z)+.43;
  const clear=(a,b)=>solids.every(([X,Z,w,d,angle=0])=>{
    const u=a-X,v=b-Z,c=Math.cos(angle),s=Math.sin(angle);
    return Math.abs(u*c-v*s)>w/2+.285||Math.abs(v*c+u*s)>d/2+.285;
  });
  for(let u=103.7;u<=105.96;u+=.02)assert.ok(clear(u,z+1.43));
  for(const [a,h] of [[104.75,.316],[105.1,.158],[105.76,0]])
    assert.ok(Math.abs(martFloor(a,z+1.43,W.ground)+h-y)<1e-5);
  assert.ok(!clear(x-.49,z+2.1));
  assert.ok(!clear(x-.87,z+5.16));
  assert.equal(martFloor(103.66,z,W.ground),undefined);
});

test('the side passage clears planting and reaches the park path at its own height',()=>{
  const items=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  martVerge(items);
  assert.ok(!items.some(({x,z,k})=>k<3&&onMartLink(x,z)));
  assert.ok(!items.some(({x,z,k})=>k<2&&Math.abs(x-109.54)<1.94&&Math.abs(z+297.16)<2.05));
  const z=-292.73;
  for(let x=104.73;x<=119.24;x+=.06){
    assert.ok(onMartLink(x,z));
    assert.ok(solids.every(([u,v,w,h])=>Math.abs(x-u)>w/2+.35||Math.abs(z-v)>h/2+.35));
    const y=martFloor(x,z,W.ground);
    assert.ok(Math.abs(y-martFloor(x+.01,z,W.ground))<.005);
  }
  assert.ok(Math.abs(martFloor(119.24,z,W.ground)-W.ground(119.24,z)-.097)<1e-5);
  assert.ok(parkRoute.some(([u,v])=>Math.hypot(u-119.24,v-z)<1.1));
  assert.equal(boxes.filter(q=>q[7]==='#674d3f').length,13);
});

test('the tile grid wraps down both treads and the lantern rests on its bracket',()=>{
  const {x,z}=martSite,y=W.ground(x,z)+.43,{P,nv}=buffers.white;
  // Each of the 23 transverse joints appears on the landing and both
  // steps, at the same distance along the shop front.
  for(const [v,h] of [[1.51,0],[1.838,-.158],[2.153,-.316]]){
    const joints=[];
    for(let i=0;i<nv*3;i+=3)
      if(Math.abs(P[i]-x+v)<.0001&&Math.abs(P[i+1]-y-h-.002)<.0001)
        joints.push(P[i+2]-z);
    assert.equal(joints.length,46);
    for(let i=0;i<23;i++)assert.ok(Math.abs((joints[2*i]+joints[2*i+1])/2-(i+1)*.315)<.0001);
  }
  const arm=boxes.find(([m,X,,Z])=>m==='metal'&&Math.abs(Z-z-3.34)<.001&&Math.abs(X-x+.125)<.001);
  const lamp=cylinders.filter(([m,X,,Z])=>m==='metal'&&Math.abs(Z-z-3.34)<.001&&Math.abs(X-x+.215)<.001);
  assert.equal(lamp.length,3);
  let top=arm[2]+arm[5];
  for(const c of lamp){
    assert.ok(c[2]<=top+.0001);
    top=c[2]+c[5];
  }
  // This subset had 12,550 triangles before the grout change. Excludes
  // unchanged globe, sign and roof beam helpers mocked above.
  const cost=boxes.length*12+cylinders.reduce((n,c)=>n+4*(c[7]??14),0)+
    Object.values(buffers).reduce((n,b)=>n+b.ni/3,0);
  assert.ok(cost<=5274,cost);
});

test('fifteen clay courses cover the whole hip with a tiled fascia and no pinholes',()=>{
  const {P,U,N,I,ni}=buffers.martFront;
  const {x,z,depth,length}=martSite,y=W.ground(x,z)+.43;
  const courses=Array.from({length:4},()=>new Map());
  let area=0,fascia=0;
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=I.subarray(i,i+3);
    if(P[3*a+1]<y+2.98)continue;
    if(!N[4*a+1]){
      if(Math.abs(P[3*a+1]-y-2.99)<.001)fascia++;
      continue;
    }
    const dx=j=>P[3*j]-P[3*a],dz=j=>P[3*j+2]-P[3*a+2];
    const projected=(dz(b)*dx(c)-dx(b)*dz(c))*.5;
    assert.ok(projected>=-1e-7);
    area+=projected;
    for(const j of [a,b,c]){
      const u=U[2*j]*1024,v=(1-U[2*j+1])*1024;
      assert.ok(u>8&&u<588&&v>=906&&v<=1017);
      const side=N[4*j]<0?0:N[4*j+2]>0?1:N[4*j]>0?2:3;
      const d=side%2?length/2+.55-Math.abs(P[3*j+2]-z-length/2):
        depth/2+.55-Math.abs(P[3*j]-x-depth/2);
      const t=d/(depth/2+.55),row=Math.round(t*15);
      assert.ok(Math.abs(t-row/15)<.0001);
      // Every corner must lie on the shared hip or inside its own face.
      const half=(side%2?depth:length)/2+.55-d;
      const offset=side%2?P[3*j]-x-depth/2:P[3*j+2]-z-length/2;
      assert.ok(Math.abs(offset)<half+.0001);
      if(Math.abs(Math.abs(offset)-half)>.0001||row===15)continue;
      const key=2*row+Number(offset>0);
      const heights=courses[side].get(key)??new Set();
      heights.add(Math.round(1000*(P[3*j+1]-y-3.19-t*1.04)));
      courses[side].set(key,heights);
    }
  }
  assert.equal(fascia,44);
  // At both ends, a lip starts 6 mm below the preceding course and
  // ends 39 mm above it. The first row instead meets the fascia.
  for(const side of courses)for(let i=0;i<30;i++)
    assert.deepEqual(side.get(i),new Set(i<2?[-6,39]:[-6,0,39]));
  assert.ok(Math.abs(area-(length+1.1)*(depth+1.1))<.001);
});
