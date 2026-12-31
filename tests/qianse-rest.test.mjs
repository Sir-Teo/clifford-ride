import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {gardenRest,onRestPad} from '../qianse-rest.js';
import {eastKerb,sections} from '../qianse-edge.js';
import {parkPaving,parkLift} from '../park-walk.js';
import {seg} from '../navigation.js';

W.setData(data);W.prepRoads();
const garden=W.pts(data.areas[135][1]),estate=W.pts(data.estate[0]);
const pad=new W.Buf(),metal=new W.Buf(),boxes=[],edges=[],ribs=[],solids=[];
gardenRest({...W,walls:edges,V:(...p)=>p,beam:(...a)=>ribs.push(a),box:(...a)=>boxes.push(a),
  solid:(...a)=>solids.push(a),buf:m=>{
    if(m==='metal')return metal;
    assert.equal(m,'pave');return pad;
  }});

test('both bearings place one column and its rim inside the uninterrupted garden wall',()=>{
  // Opposite vertices on the first post ring locate the centre.
  const x=(metal.P[0]+metal.P[36])/2,y=metal.P[1],z=(metal.P[2]+metal.P[38])/2;
  assert.ok(sections.some(([a,b])=>a<z-2&&b>z+2));
  assert.ok(x-eastKerb(z)>2.6&&W.roadGap(x,z)>4);
  // Apply the same eastward alignment as the rendered garden wall.
  const sight=(u,v,offset)=>Math.atan2(u-101.25,offset-v)*180/Math.PI;
  for(const [v,a] of [[-78.25,98.5],[-86.05,137.7]])assert.ok(Math.abs(sight(x,z,v)-a)<2);
  const [[X,Z,w,d]]=solids;
  assert.ok(X+w/2<110.66&&Z+d/2<z-4.5);
  for(const [v,a] of [[-78.25,63],[-86.05,109]])assert.ok(Math.abs(sight(X,Z,v)-a)<2);
  const panels=boxes.filter(([m])=>m==='white');
  const rails=boxes.filter(([m,,,,w])=>m==='metal'&&w===.065);
  assert.equal(panels.length,2);
  for(const [i,[,,y,,,h]] of panels.entries()){
    assert.ok(Math.abs(y-rails[i][2]-rails[i][5])<.004);
    assert.ok(Math.abs(y+h-rails[i+1][2])<.004);
  }
  assert.equal(ribs.length,8);
  for(const [,,[u,h,v]] of ribs){
    assert.ok(h-y>2.6&&Math.abs(Math.hypot(u-x,v-z)-1.431)<.001);
    assert.ok(W.inside(garden,u,v)&&W.inside(estate,u,v));
  }
  assert.equal(edges.length,8);
  for(const [i,[u,v,U,V]] of edges.entries()){
    assert.ok(Math.abs(Math.hypot(x-u,z-v)-.628)<1e-5);
    const [a,b]=edges[(i+1)%edges.length];
    assert.ok(Math.hypot(a-U,b-V)<1e-5);
  }
  const triangles=(pad.ni+metal.ni)/3+12*(ribs.length+boxes.length);
  assert.equal(triangles,515);
});

test('a projecting band surrounds the canopy and every exposed triangle faces out',()=>{
  const {P,N,I,ni,nv}=metal,base=W.ground(109.72,-76.98)+.097;
  const p=i=>Array.from(P.subarray(i*3,i*3+3));
  const rings=new Map();
  for(let i=0;i<nv;i++){
    const [x,y,z]=p(i),r=Math.hypot(x-109.72,z+76.98);
    rings.set(+(y-base).toFixed(3),+r.toFixed(3));
  }
  assert.deepEqual([...rings].filter(([h])=>h>=2.57),
    [[2.57,1.36],[2.596,1.45],[2.665,1.45],[2.69,1.431],[2.93,0]]);
  assert.equal(ni/3,216+62);
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=I.subarray(i,i+3),A=p(a);
    const [x,y,z]=p(b).map((q,k)=>q-A[k]),[u,v,w]=p(c).map((q,k)=>q-A[k]);
    const j=a*4;
    assert.ok((y*w-z*v)*N[j]+(z*u-x*w)*N[j+1]+(x*v-y*u)*N[j+2]>0);
  }
});

test('the flush pad meets the path at the chord and a walker can circle the seat',()=>{
  const at=i=>Array.from(pad.P.slice(3*i,3*i+3));
  let area=0;
  for(let i=0;i<pad.ni;i+=3){
    const [a,b,c]=Array.from(pad.I.slice(i,i+3),at);
    const twice=(b[2]-a[2])*(c[0]-a[0])-(c[2]-a[2])*(b[0]-a[0]);
    assert.ok(twice>0);area+=twice/2;
    for(const [x,y,z] of [a,b,c]){
      assert.ok(Math.abs(y-W.ground(x,z)-.097)<.00001);
      assert.ok(x<=110.66001&&W.inside(garden,x,z));
    }
    assert.ok(onRestPad((a[0]+b[0]+c[0])/3,(a[2]+b[2]+c[2])/3));
  }
  const radius=1.54,d=.94;
  const exact=(Math.PI-Math.acos(d/radius))*radius**2+d*Math.sqrt(radius**2-d*d);
  assert.ok(Math.abs(area-exact)<.08);
  for(let z=-78.17;z<=-75.79;z+=.05){
    assert.ok(onRestPad(110.66,z));
    assert.ok(!onRestPad(110.661,z));
  }
  for(let i=0;i<64;i++){
    const a=i*Math.PI/32,x=109.72+Math.cos(a)*1.25,z=-76.98+Math.sin(a)*1.25;
    assert.ok(onRestPad(x,z)||x>110.66);
    assert.ok(parkPaving(x,z));
    assert.equal(parkLift(x,z),.097);
    assert.ok(edges.every(([u,v,U,V])=>seg(x,z,[u,v],[U,V])[0]>.59));
  }
});

test('the red seat wraps the column with a continuous underside and no internal caps',()=>{
  const {P}=metal,y=W.ground(109.72,-76.98)+.097;
  const profile=[[.188,-.077],[.188,.312],[.379,.397],[.596,.397],[.624,.444],
    [.624,.512],[.218,.512],[.188,.552],[.188,2.48],[.312,2.57]];
  const point=i=>P.subarray(i*3,i*3+3);
  for(let k=0;k<profile.length-1;k++)for(let j=0;j<12;j++){
    const i=k*24+j*2;
    if(k)assert.deepEqual(point(i),point(i-23));
    for(const t of [0,1]){
      const [x,h,z]=point(i+t),[radius,level]=profile[k+t];
      assert.ok(Math.abs(Math.hypot(x-109.72,z+76.98)-radius)<.00001);
      assert.ok(Math.abs(h-y-level)<.00001);
    }
  }
});
