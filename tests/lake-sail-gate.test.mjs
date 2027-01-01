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

test('each tapered bin has a raised lid and two grounded wheels beside the grate',()=>{
  const bins=[],floor=(x,z)=>.01*x-.02*z;
  sailGate({ground:floor,mats:{lakeStone:{}},box(){},cyl(){},solid(){},
    buf(m,x,z){
      const b=new Buf();
      if(m==='lakeStone'&&x>388)bins.push({b,x,z});
      return b;
    }},floor);
  assert.equal(bins.length,2);
  for(const {x,z,b:{P,N,I,nv,ni}} of bins){
    assert.equal(nv,104);
    assert.equal(ni/3,68);
    const h=floor(x,z);
    const width=y=>{
      const xs=[];
      for(let j=0;j<nv;j++)if(Math.abs(P[3*j+1]-h-y)<.0001)xs.push(P[3*j]);
      assert.ok(xs.length>=4);
      return Math.max(...xs)-Math.min(...xs);
    };
    assert.ok(width(.021)<width(.821)&&width(.821)<width(.874)&&width(.874)>width(.925));
    for(const sign of [-1,1]){
      const tread=[];
      for(let j=56;j<nv;j++){
        const [u,y,v]=P.subarray(3*j,3*j+3);
        if(sign*(v-z)<0)continue;
        assert.ok(u<388.52);
        tread.push(y-floor(u,v));
      }
      assert.equal(tread.length,24);
      assert.ok(Math.abs(Math.min(...tread))<.002);
    }
    for(let i=0;i<ni;i+=3){
      const [a,b,c]=I.subarray(i,i+3);
      const delta=j=>[0,1,2].map(k=>P[3*j+k]-P[3*a+k]);
      const [u,v,w]=delta(b),[U,V,W]=delta(c);
      const [nx,ny,nz]=N.subarray(a*4,a*4+3);
      assert.ok((v*W-w*V)*nx+(w*U-u*W)*ny+(u*V-v*U)*nz>0);
    }
  }
});
