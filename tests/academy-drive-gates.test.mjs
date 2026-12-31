import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {driveGates,driveWalk} from '../academy-drive-gates.js';
import {schoolGatehouses} from '../landmarks.js';
import {noticeApron} from '../school-notices.js';
import {parkingHeights} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const {roads,at,ground,roadY}=W,drive=roads[409],lift=roadY(5)+.11;
const mesh={},solids=[],boxes=[],bolts=[];
driveGates({...W,solid:(...p)=>solids.push(p),box:(...p)=>boxes.push(p),
  cyl:(...p)=>{if(p[4]===.014)bolts.push(p)},
  buf:m=>mesh[m]??=new W.Buf()});
const pave={},scene={children:[{isMesh:true,material:pave,geometry:mesh.pave.geo()}]};
function gap(x,z,[a,b,w,d,yaw=0]){
  const c=Math.cos(yaw),s=Math.sin(yaw),u=x-a,v=z-b;
  return Math.hypot(Math.max(0,Math.abs(c*u-s*v)-w/2),Math.max(0,Math.abs(s*u+c*v)-d/2));
}

test('both tiled passages follow the ground creases including the north booth corner',()=>{
  const X=[],Z=[];
  for(const [a,b] of [[-184.49,-174.58],[-134.32,-124.51]]){
    for(let i=0;i<144;i++)for(let j=0;a+j*.04<b;j++){
      const x=249.33+i*.04,z=a+j*.04;
      if(driveWalk(x,z)){X.push(x);Z.push(z)}
    }
  }
  const Y=parkingHeights(X,Z,scene,{pave},ground);
  for(let i=0;i<Y.length;i++)assert.ok(Math.abs(Y[i]-ground(X[i],Z[i])-lift)<.005,
    'paving at '+[X[i],Z[i]]);
  assert.ok(scene.children[0].geometry.index.count/3<=136);
});

test('both pairs of hinged leaves follow the kerbs without narrowing either turn',()=>{
  const leaves=solids.filter(([, ,w])=>w>2.8);
  assert.equal(leaves.length,4);
  for(const wall of leaves){
    const rails=boxes.filter(([m,x,,z,w,h])=>m==='metal'&&h>1.8&&w<.1&&gap(x,z,wall)<.001);
    assert.ok(rails.length>=12);
    for(let j=1;j<rails.length;j++)assert.ok(rails[j][5]>rails[j-1][5]);
  }
  for(let i=0;i<=drive.len;i+=.1){
    const [x,z]=at(drive,i);
    for(const wall of solids)assert.ok(gap(x,z,wall)>drive.w/2);
    assert.equal(driveWalk(x,z),false);
  }
});

test('the caster on each folded leaf touches the actual sloping pavers',()=>{
  const {nv,P}=mesh.white;
  const wheels=new Map();
  for(let i=0;i<nv;i++){
    const [x,y,z]=P.subarray(3*i,3*i+3);
    if(x<254)continue;
    const key=Math.round(z);
    if((wheels.get(key)?.y??Infinity)>y)wheels.set(key,{x,y,z});
  }
  assert.equal(wheels.size,4);
  for(const {x,y,z} of wheels.values()){
    const [base]=parkingHeights([x],[z],scene,{pave},ground);
    assert.ok(Math.abs(base-y)<.005);
    const pickets=boxes.filter(([,X,,Z,,h])=>X>254&&Math.abs(Z-z)<.1&&h>1.8);
    const [axle,end]=pickets.slice(-2);
    assert.ok(Math.abs(axle[1]-x)<.025&&Math.abs(axle[3]-z)<.001);
    const guide=boxes.find(([,X,,Z,w])=>X>axle[1]&&X<end[1]&&Math.abs(Z-z)<.1&&w===.198);
    const bolt=bolts.find(b=>Math.abs(b[3]-z)<.09);
    assert.ok(guide[2]>bolt[2]&&guide[2]+guide[5]<bolt[2]+bolt[5]);
    assert.ok(bolt[1]-bolt[4]>axle[1]+.024&&bolt[1]+bolt[4]<end[1]);
  }
  assert.equal(mesh.metal.ni/3,12,'six flat marks on the two bronze plaques');
});

test('the paths between both booths and the piers give the walker a paved through route',()=>{
  const {x,north,south,width,depth}=schoolGatehouses;
  const walls=[...solids,[x,north,width+.32,depth],[x,south,width+.32,depth]];
  const X=[],Z=[];
  for(const z of [-183.875,-125.32])for(let q=249.34;q<255.05;q+=.07){
    for(const wall of walls)assert.ok(gap(q,z,wall)>.35);
    assert.ok(driveWalk(q,z)&&noticeApron(q,z));
    X.push(q);Z.push(z);
  }
  const Y=parkingHeights(X,Z,scene,{pave},ground);
  for(let i=0;i<Y.length;i++)assert.ok(Math.abs(Y[i]-ground(X[i],Z[i])-lift)<.015);
  for(const z of [north,south,-154.45])assert.equal(driveWalk(x,z),false);
});

test('four tapered shoulders meet the pier caps and only the south booth pier carries a blue plate',()=>{
  const caps=boxes.filter(([m,x,,,w])=>m==='white'&&x===251.5&&w>.55);
  assert.equal(caps.length,4);
  const {P,N,nv,ni}=mesh.white;
  for(const [,x,y,z,w,,d] of caps){
    let corners=0;
    for(let j=0;j<nv;j++){
      if(N[j*4+1]>=0||Math.abs(P[j*3+1]-y)>.001||Math.abs(P[j*3+2]-z)>d/2)continue;
      const dx=Math.abs(P[j*3]-x),dz=Math.abs(P[j*3+2]-z);
      assert.ok(dx>.25&&dx<w/2&&dz>.25&&dz<d/2);
      corners++;
    }
    assert.equal(corners,8);
  }
  const plates=boxes.filter(b=>b[7]==='#245082');
  assert.equal(plates.length,1);
  assert.ok(plates[0][3]>-126&&plates[0][3]<-125);
  // Four complete castors, four wall-mounted discs and sixteen slopes.
  assert.equal(ni/3,4*(92+58+8));
});
