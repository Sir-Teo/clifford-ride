import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {approachX,palmStrip} from '../tianhu-verge.js';

W.setData(data);
W.prepRoads();
const batches={},walls=[],lights=[];
let samples=0;
palmStrip({walls,lin:W.lin,buf:m=>batches[m]??=new W.Buf(),
  ground:(x,z)=>{samples++;return W.ground(x,z)},cyl:(...args)=>lights.push(args)});

test('paired capped lights sit inside the palm bed and clear the red leaves',()=>{
  assert.equal(walls.length,52);
  for(const [x,z,X,Z] of walls){
    assert.ok(W.roadGap(x,z)>2.1);
    assert.ok(walls.some(([u,v])=>u===X&&v===Z));
  }
  assert.equal(lights.length,6);
  const caps=lights.filter(t=>t[8]<t[4]);
  assert.deepEqual(caps.map(([,x,,z])=>Math.sign(x-approachX(z))),[-1,1]);
  const {P,nv}=batches.white;
  for(const [,x,y,z,r,h] of caps){
    assert.ok(Math.abs(x-approachX(z))+r<1.44&&z>95&&z<98);
    assert.ok(y+h-W.ground(x,z)>.6);
    for(let k=0;k<nv;k++){
      assert.ok(Math.hypot(P[k*3]-x,P[k*3+2]-z)>r);
      assert.ok(Math.abs(P[k*3+2]-103.8)>.36);
    }
  }
});

test('all raw verge faces wind outwards without collapsed end triangles',()=>{
  let tris=lights.reduce((n,t)=>n+4*t[7],0);
  for(const {ni,P,I,N} of Object.values(batches)){
    tris+=ni/3;
    for(let k=0;k<ni;k+=3){
      const [a,b,c]=Array.from(I.subarray(k,k+3),i=>new Vector3().fromArray(P,3*i));
      const n=new Vector3().fromArray(N,4*I[k]);
      assert.ok(b.sub(a).cross(c.sub(a)).dot(n)>0);
    }
  }
  assert.ok(tris<=1608&&samples<=410);
});
