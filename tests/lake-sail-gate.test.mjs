import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf} from '../world.js';
import {sailGate} from '../lake-sail-gate.js';

test('each gate globe shares its glass vertices and closes against an aligned crown',()=>{
  const buffers={},caps=[];
  sailGate({ground:()=>0,mats:{lakeDownlight:{}},box(){},solid(){},
    buf:m=>buffers[m]??=new Buf(),
    cyl(m,x,y,z,r,h,c,n){if(h===.022)caps.push({x,y,z,r,n})}},()=>0);
  const {P,I,N,nv,ni}=buffers.lakeDownlight;
  assert.equal(caps.length,3);
  assert.equal(nv,3*32);
  assert.equal(ni,3*32*3);
  for(const {x,y,z,r,n} of caps){
    const top=new Set();
    for(let i=0;i<nv;i++){
      const u=P[3*i]-x,v=P[3*i+2]-z,h=P[3*i+1]-y;
      if(Math.hypot(u,v)>.16)continue;
      if(Math.abs(h)<.0001){
        assert.ok(Math.abs(Math.hypot(u,v)-r)<.0001);
        const angle=Math.atan2(u,v)*n/(2*Math.PI);
        assert.ok(Math.abs(angle-Math.round(angle))<.001);
        top.add(Math.round(angle+n)%n);
      }
      const normal=N.subarray(i*4,i*4+3);
      assert.ok((u*normal[0]+(h+.125)*normal[1]+v*normal[2])/(127*Math.hypot(u,h+.125,v))>.99);
    }
    assert.equal(top.size,n);
  }
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=I.subarray(i,i+3);
    const delta=j=>[0,1,2].map(k=>P[3*j+k]-P[3*a+k]);
    const [u,v,w]=delta(b),[U,V,W]=delta(c);
    const [x,y,z]=N.subarray(a*4,a*4+3);
    assert.ok((v*W-w*V)*x+(w*U-u*W)*y+(u*V-v*U)*z>0);
  }
});
