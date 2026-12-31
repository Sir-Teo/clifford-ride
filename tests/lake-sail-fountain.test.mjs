import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {sailApproach,clearSailWalk} from '../lake-sails.js';
import {sailFountain} from '../lake-sail-fountain.js';

W.setData(data);W.prepRoads();
const x=388.65,z=837.2,y=W.ground(x,z);
function draw(compact){
  const mesh=new W.Buf(),boxes=[],solids=[];
  sailFountain({compact,ground:W.ground,mats:{lakeStone:{}},
    buf:key=>{assert.equal(key,'lakeStone');return mesh},
    box:(...b)=>boxes.push(b),solid:(...w)=>solids.push(w)});
  return {mesh,boxes,solids};
}

test('the two bowls sit on a stepped plinth above a level, embedded basin',()=>{
  const {mesh,boxes,solids}=draw(true),full=draw(false);
  assert.deepEqual(solids,full.solids);
  assert.deepEqual(mesh.P,full.mesh.P);
  assert.equal(boxes.length,4);
  assert.ok(mesh.ni/3+12*boxes.length<1700);
  let height=0,bottom=0,lower=0,upper=0;
  for(let i=0;i<mesh.nv;i++){
    const [u,h,v]=mesh.P.subarray(i*3,i*3+3);
    const r=Math.hypot(u-x,v-z);
    assert.ok(r<2.601&&!sailApproach(u,v));
    if(h<y){
      bottom++;
      assert.ok(h<W.ground(u,v));
    }
    if(h-y>1.8&&h-y<2.2)lower=Math.max(lower,r);
    if(h-y>2.3&&h-y<2.6)upper=Math.max(upper,r);
    height=Math.max(height,h-y);
  }
  assert.ok(bottom>24&&lower>.83&&upper>.4&&upper<.42&&Math.abs(height-2.869)<.001);
});

test('flat crown has a continuous, upward facing cap with no collapsed triangles',()=>{
  const {mesh:{P,I,ni}}=draw(false);
  let area=0;
  for(let i=0;i<ni;i+=3){
    const a=3*I[i],b=3*I[i+1],c=3*I[i+2];
    const u=P[b]-P[a],v=P[b+1]-P[a+1],w=P[b+2]-P[a+2];
    const U=P[c]-P[a],V=P[c+1]-P[a+1],Z=P[c+2]-P[a+2];
    const up=w*U-u*Z;
    assert.ok(Math.hypot(v*Z-w*V,up,u*V-v*U)>1e-7);
    if(P[a+1]-y>2.868&&v===0&&V===0){
      assert.ok(up>0);
      area+=up/2;
    }
  }
  assert.ok(area>.059&&area<.062);
});

test('trunks clear the basin and the solid edge leaves both paths open',()=>{
  const {solids}=draw(false);
  const pass=(u,v)=>solids.every(([a,b,w,d])=>Math.abs(u-a)>=w/2+.6||Math.abs(v-b)>=d/2+.6);
  assert.ok(!pass(x,z));
  for(let t=0;t<=100;t++){
    for(const u of [383.35,384,384.65])assert.ok(pass(u,832+t*.14));
    for(const v of [840.72,841.5,842.28])assert.ok(pass(371.1+t*.249,v));
  }
  for(const [u,v,k] of data.items)if(k<3&&Math.hypot(u/10-x,v/10-z)<9){
    const t={x:u/10,z:v/10,k};
    clearSailWalk(t);
    assert.ok(Math.hypot(x-t.x,z-t.z)>3.2&&!sailApproach(t.x,t.z));
  }
});

test('the lower rim has eight scallops, the upper lip is level and the mouldings share smooth ring normals',()=>{
  const {mesh:{P,N,nv,ni},boxes}=draw(false);
  assert.ok(nv<1600&&ni/3<1570);
  const crests=new Set(),upper=new Set();
  for(let i=0;i<nv;i++){
    const u=P[3*i]-x,h=P[3*i+1]-y,v=P[3*i+2]-z,r=Math.hypot(u,v);
    const [a,b,c]=N.subarray(4*i,4*i+3);
    assert.ok(Math.abs(Math.hypot(a,b,c)-127)<1);
    if(Math.abs(r-.84)<.001&&h>1.988)crests.add(Math.atan2(v,u));
    if(Math.abs(r-.412)<.001&&h>2.3){
      assert.ok(Math.abs(h-2.423)<.001);
      upper.add(Math.atan2(v,u));
    }
    // The outer wall is cylindrical. Each normal follows its radius.
    if(Math.abs(r-2.54)<.001&&b===0)assert.ok((a*u+c*v)/r>126);
  }
  assert.equal(crests.size,8);
  assert.equal(upper.size,16);
  for(let i=1;i<boxes.length;i++)
    assert.ok(Math.abs(boxes[i-1][2]+boxes[i-1][5]-boxes[i][2])<1e-6);
});
