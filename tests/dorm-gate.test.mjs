import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {seg} from '../navigation.js';
import {dormGate,dormPlant} from '../dorm-gate.js';
import {dormFront,dormGateLift} from '../college-road.js';
import {dormCourtLift} from '../dorm-court.js';
import {gateReturn} from '../dorm-plan.js';

W.setData(data);W.prepRoads();
const {roads,ground,D}=W,r=roads[4],cut=W.kerbCuts(D.bays);
const walls=[],signs=[],fixtures=[],stiles=[],notices=[],B={};
const cars=dormGate({...W,solid:(...p)=>walls.push(p),buf:m=>B[m]??=new W.Buf(),
  box(m,x,y,z,w,h,d){
    if(m==='metal'&&w===.054&&h===1.986)stiles.push([x,z]);
    if(m==='metal'&&w>.2&&w<.5&&z>72.3&&z<72.5)notices.push([x,y,z,w,h,d]);
  },put:(m,g,p)=>fixtures.push({m,g,p}),at:(...p)=>p,sign:(...p)=>signs.push(p)});
const ring=W.pts(D.estate[0]);
function inside(x,z){
  assert.ok(W.inside(ring,x,z)&&Math.min(...ring.map((a,i)=>seg(x,z,a,ring[(i+1)%ring.length])[0]))>260);
}
test('dorm gate ② and the closed leaves line up with the school garden across both tiers',()=>{
  assert.ok(dormFront(roads));
  for(const i of [4,9])assert.deepEqual(dormGate({D,roads:roads.with(i,roads[i+1])}),[]);
  assert.deepEqual(dormGate({D:{},roads}),[]);
  assert.equal(signs.length,1);
  const [[label,x,y,z,yaw]]=signs;
  assert.equal(label,'2');assert.ok(x<320&&z>76&&yaw===0&&y>ground(x,z)+1.78);
  assert.ok(walls.some(([X,Z,w])=>X===323.25&&Z===72.4&&w===3.5));
  assert.ok(walls.some(([X,Z,w])=>X===326.75&&Z===72.4&&w===3.5));
  assert.equal(stiles.length,6);
  assert.deepEqual(stiles.filter(([,z])=>z===72.4).map(([x])=>x),[323.25,325,326.75]);
  assert.ok(B.rail.nv>=4*36);
  for(const [x,z,w,d,a=0] of walls){
    for(const i of [-.5,.5])for(const j of [-.5,.5]){
      const X=x+i*w*Math.cos(a)+j*d*Math.sin(a),Z=z-i*w*Math.sin(a)+j*d*Math.cos(a);
      inside(X,Z);assert.ok(Z<77&&X<394.91);
    }
  }
  assert.ok(Math.abs(dormGateLift(325,64.81)-dormCourtLift(325,64.79))<.01);
  for(let z=64.81;z<84;z+=.1)assert.ok(dormGateLift(325,z)>.07);
  for(const p of [[325,89],[325,60],[404,78],[415,79],[238,81]])assert.equal(dormGateLift(...p),0);
});

test('the blue rim of ② meets both the masonry and the pale disc beneath the numeral',()=>{
  const [[,x,y,z,,w,h,style]]=signs;
  const parts=fixtures.filter(({m,p})=>m==='metal'&&p[0]===x&&p[1]===y);
  assert.equal(parts.length,2);
  const rim=parts.find(({g})=>g.type==='CylinderGeometry');
  const face=parts.find(({g})=>g.type==='CircleGeometry');
  const [,axis,side]=walls.find(([u,,w,d])=>u===x&&w===d);
  const r=rim.g.parameters,f=face.g.parameters;
  assert.equal(rim.p[4],Math.PI/2);
  assert.ok(rim.p[2]-r.height/2<=axis+side/2&&r.radiusBottom<side/2);
  assert.ok(Math.abs(rim.p[2]+r.height/2-face.p[2])<1e-6);
  assert.equal(r.radiusTop,f.radius);
  assert.equal(r.radialSegments,f.segments);
  assert.ok(z>face.p[2]&&z-face.p[2]<.003);
  assert.ok(w<2*f.radius&&h*style.fill>1.6*f.radius&&h*style.fill<2*f.radius);
  assert.ok(rim.g.index.count+face.g.index.count<=72*3);
});

test('all three notices meet the bars and stay inside the closed gate footprint',()=>{
  assert.equal(notices.length,3);
  const {P,nv,ni}=B.metal;
  assert.equal(ni,9*6);
  for(const [x,y,z,w,h,d] of notices){
    const [,axis,,depth]=walls.find(([u,v,width])=>v===72.4&&Math.abs(u-x)<width/2);
    assert.ok(z-d/2<=axis&&z+d/2>axis+.067/2);
    let count=0,band=false;
    for(let i=0;i<nv*3;i+=12){
      if(Math.abs(P[i]-x)>w/2)continue;
      count++;
      assert.ok(P[i+3]<x+w/2&&P[i+1]>y&&P[i+7]<y+h);
      assert.ok(P[i+2]>z+d/2&&P[i+2]<axis+depth/2);
      if(P[i+7]-P[i+1]>.07)band=true;
    }
    assert.equal(count,3);
    assert.equal(band,x===327.93);
  }
});

test('diagonal stalls stay on the school shoulder and keep the pedestrian strip and both lamps',()=>{
  const items=D.items.map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>!dormPlant(t));
  const lamps=items.filter(({x,z,k})=>k===3&&x>250&&x<410&&z>79&&z<84);
  assert.deepEqual(lamps.map(t=>t.x),[308.3,372.3]);
  assert.equal(cars.length,9);
  for(const t of cars){
    inside(t.x,t.z);
    assert.ok(t.z===79.74&&Math.abs(t.x-325)>8.3&&t.s>3.78&&t.s<3.91);
    assert.ok(cut(t.x,83.92,r)&&!cut(t.x,94.18,r));
    assert.ok(items.every(q=>Math.abs(q.x-t.x)>2.93||Math.abs(q.z-t.z)>2.79));
    assert.ok(cars.every(q=>q===t||Math.abs(t.x-q.x)>3.46));
  }
  assert.ok(items.every(t=>t.k>2||t.x<251.6||t.x>410||t.z<76.7||t.z>83.9));
  for(let i=0;i<B.lane.nv;i++){
    const [x,y,z]=B.lane.P.slice(i*3,i*3+3);
    assert.ok(x>251.5&&x<411.5&&z>76.6&&z<84.2);
    assert.ok(Math.abs(y-ground(x,z)-.143)<.0001);
  }
});

test('gate paving follows both masonry bends and the graded shoulder stops at the mart flags',()=>{
  const {lane,pave}=B;
  assert.ok(lane.nv+pave.nv<=441&&lane.ni+pave.ni<=650*3);
  for(const [d,z] of gateReturn.slice(0,2))for(const sign of [-1,1]){
    const x=325+sign*d;
    assert.ok(pave.P.subarray(0,pave.nv*3).some((v,i)=>i%3===0&&
      Math.abs(v-x)<.0001&&Math.abs(pave.P[i+2]-z)<.0001));
  }
  let area=0;
  for(const {P,I,ni} of [lane,pave])for(let i=0;i<ni;i+=3){
    const [a,b,c]=Array.from(I.subarray(i,i+3),j=>3*j);
    const size=((P[b+2]-P[a+2])*(P[c]-P[a])-(P[b]-P[a])*(P[c+2]-P[a+2]))/2;
    assert.ok(size>.4);
    const [x,y,z]=[0,1,2].map(k=>(P[a+k]+P[b+k]+P[c+k])/3);
    if(P===lane.P){
      area+=size;
      assert.ok(x<394.9||z>=78.19);
    }else if(z>72.4){
      const [[d,l],[e,r]]=z<74.25?gateReturn:gateReturn.slice(1);
      assert.ok(Math.abs(x-325)<d+(e-d)*(z-l)/(r-l));
    }
    if(z>72.4)assert.ok(Math.abs(y-ground(x,z)-.143)<.014);
  }
  assert.ok(Math.abs(area-((411.4-251.6)*7.54-(411.4-394.9)*1.55))<.01);
});

test('square shoulders flare above the gate fittings and keep the original pier footprints',()=>{
  const shoulders=fixtures.filter(f=>f.m==='plain');
  const fittings=fixtures.filter(({g})=>g.type==='SphereGeometry');
  assert.equal(shoulders.length,35);
  assert.equal(fittings.length,shoulders.length);
  assert.equal(new Set(fittings.map(f=>f.g)).size,1);
  for(const {g,p:[x,y,z]} of shoulders){
    const [,,w]=walls.find(([u,v,w,d])=>u===x&&v===z&&w===d);
    assert.equal(w,(z===72.4||z===76.53) ? .397 : .295);
    const {radiusTop,radiusBottom,height}=g.parameters;
    assert.ok(radiusTop*Math.SQRT2>w&&radiusBottom*Math.SQRT2<w);
    assert.ok(Math.abs(y+height/2-ground(x,z)-2.45)<1e-6);
    const fitting=fittings.find(({p:[u,h,v]})=>u===x&&h<y&&v===z+w/2);
    assert.ok(fitting&&g.index.count+fitting.g.index.count<56*3);
  }
});
