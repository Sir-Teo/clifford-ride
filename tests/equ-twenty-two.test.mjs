import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {equPaths} from '../equ-paths.js';
import {equGate,equGateLift,equGatePath} from '../equ-twenty-two.js';
import {equBelts} from '../equ-belts.js';
import {roadIndex,roadLift} from '../navigation.js';

W.setData(data);
W.prepRoads();
const paths=equPaths(W.D.equ.sites,W.ground,W.roads);
const {roadH}=roadIndex(W.roads);
const solids=[],boxes=[],buffers={};
const site={ground:W.ground,lin:W.lin,solid:(...p)=>solids.push(p),box:(...p)=>boxes.push(p),
  buf:name=>buffers[name]??=new W.Buf()};
equGate(site);
equGatePath(site,W.lin);

test('the gate and paving fit the fence opening with no extra materials',()=>{
  assert.deepEqual(Object.keys(buffers).sort(),['hedge','iron','pave','plain','rail']);
  let tris=12*boxes.length;
  for(const B of Object.values(buffers)){
    tris+=B.ni/3;
    assert.ok(B.P.subarray(0,B.nv*3).every(Number.isFinite));
    assert.ok(B.I.subarray(0,B.ni).every(i=>i<B.nv));
  }
  assert.ok(tris<=492);
  assert.equal(solids.filter(([,,w])=>w===.84).length,2);
  const {P,nv}=buffers.pave;
  for(let i=0;i<nv*3;i+=3){
    const x=P[i],z=P[i+2],h=P[i+1]-W.ground(x,z);
    if(h<0)continue;
    // Move edge probes 0.1 mm in to allow for Float32 coordinates.
    const u=Math.max(400.32005,Math.min(410.01995,x));
    const v=z+Math.sign(222.45-.75*Math.max(405-u,0)-z)*.0001;
    assert.ok(Math.abs(equGateLift(u,v)-h)<.001);
  }
});

test('the 681 kerb and 福荫路 footway join the gate in both walking directions',()=>{
  for(const off of [-1.13,0,1.13]){
    let last;
    for(let i=0;i<=260;i++){
      const x=399.5+i*.045,z=222.45-.75*Math.max(0,405-Math.max(400.32,x))+off;
      const y=W.ground(x,z)+Math.max(paths.lift(x,z),roadLift(roadH,x,z,W.roadY));
      assert.ok(last===undefined||Math.abs(y-last)<.02);
      last=y;
      for(const [X,Z,w,d] of solids)assert.ok(Math.abs(x-X)>w/2+.38||Math.abs(z-Z)>d/2+.38);
      for(const t of equBelts())assert.ok(Math.hypot(x-t.x,z-t.z)>1.5);
    }
  }
  assert.equal(equGateLift(402,216),0);
  assert.equal(equGateLift(410.1,222.45),0);
});

test('the worn strip stays flush, and the lid and curved beds stay clear of the gate leaves',()=>{
  const {pave,iron,hedge,rail}=buffers;
  assert.equal(rail.nv,44);
  for(let i=0;i<rail.nv;i++)assert.ok(Math.abs(rail.P[3*i+2]-222.45)>2);
  let bands=0;
  for(let i=0;i<pave.nv*3;i+=12){
    const [x,,z]=pave.P.subarray(i,i+3);
    if(x===405&&Math.abs(z-222.45)<1.94&&Math.abs(pave.P[i+3]-405)<.001&&
      Math.abs(pave.P[i+6]-405.31)<.001&&pave.P[i+5]-z>.16)bands++;
  }
  assert.equal(bands,14);
  assert.equal(iron.nv,4);
  for(let i=0;i<iron.nv;i++){
    const [x,y,z]=iron.P.subarray(i*3,i*3+3);
    assert.ok(x>408&&z<222&&Math.abs(y-W.ground(x,z)-equGateLift(x,z)-.009)<.001);
  }
  for(let i=0;i<hedge.nv;i++){
    const [x,y,z]=hedge.P.subarray(i*3,i*3+3);
    if(y-W.ground(x,z)<1)assert.equal(equGateLift(x,z),0);
  }
});

test('the south screen follows the 227 fence return beyond the existing gate opening',()=>{
  const panel=boxes.find(([m,x,y,z,w,h,d])=>m==='plain'&&z>226&&d>3);
  const [,x,y,z,w,h,d]=panel;
  assert.ok(x>407.53&&x+w/2<408&&z-d/2>=224.92+.41);
  const edge=buffers.rail;
  let seams=0;
  for(let i=0;i<edge.nv;i++){
    const [X,Y,Z]=edge.P.subarray(3*i,3*i+3);
    if(Z<225)continue;
    seams++;
    assert.ok(X>x+w/2&&X<x+w/2+.02&&Y>=y&&Y<y+h);
    assert.ok(Math.abs(Z-z)<=d/2+.0001&&equGateLift(X,Z)===0);
  }
  assert.equal(seams,4);
});

test('the flared approach carries diagonal arrivals between the stone bed edges',()=>{
  const {P,nv}=buffers.plain;
  const sides=[0,0];
  for(let i=0;i<nv*3;i+=3){
    const x=P[i],z=P[i+2],h=P[i+1]-W.ground(x,z);
    if(h<=.35)continue;
    assert.ok(Math.abs(h-.354)<.001);
    assert.equal(equGateLift(x,z),0);
    sides[+(z>222.45)]++;
  }
  assert.deepEqual(sides,[8,8]);
  for(const d of [-1,1])for(let i=0;i<=190;i++){
    const x=408.1+i*.01,z=222.45+d*(1.76+i*.0124/1.99);
    assert.ok(equGateLift(x,z)>.24);
  }
});

test('both open iron leaves rise from the stone hinges and divide at the horizontal tie',()=>{
  const {P,N,nv}=buffers.rail;
  for(const sign of [-1,1]){
    const z=222.45+sign*2.051;
    const stiles=boxes.filter(([m,,,Z,w])=>m==='metal'&&Math.abs(Z-z)<.001&&w===.074)
      .sort((a,b)=>a[1]-b[1]);
    assert.equal(stiles.length,2);
    const [free,hinge]=stiles;
    assert.ok(Math.abs(free[5]-hinge[5]-.35)<.001);
    const y=free[2]-.09;
    let top=0,tie=0;
    for(let j=0;j<nv;j++){
      const [X,Y,Z]=P.subarray(j*3,j*3+3);
      if(Math.abs(Z-z)>.04)continue;
      if(N[4*j+1]>120){
        top++;
        assert.ok(Math.abs(Y-y-(X<406?2:1.65))<.001);
      }
      if(Math.abs(Y-y-.94)<.001)tie++;
    }
    assert.equal(top,4);
    assert.equal(tie,8);
  }
});
