import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {berths,vessel} from '../lake-marina.js';

for(const boat of berths(W.rng))test('the rim faces up, the hull outwards and both lines reach the finger at '+boat.s+','+boat.t,()=>{
  const [x,z]=boat.point(0,0),mesh=new W.Buf(),cleats=[],pads=[];
  vessel({...W,buf:()=>mesh,cyl(m,a,h,b){cleats.push([a,b])},box(m,a,h,b,w){
    if(w===.172)pads.push([a,b]);
  }},0,boat);
  const {P,N,I,ni}=mesh;
  assert.equal(ni/3,156);
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=[I[i],I[i+1],I[i+2]].map(k=>P.subarray(k*3,k*3+3));
    const [u,v,w]=b.map((q,j)=>q-a[j]),[U,V,Z]=c.map((q,j)=>q-a[j]);
    const [nx,ny,nz]=N.subarray(4*I[i],4*I[i]+3);
    assert.ok((v*Z-w*V)*nx+(w*U-u*Z)*ny+(u*V-v*U)*nz>0);
    if(i>=300)continue;
    const band=Math.floor(i/6)%5,dot=(a[0]-x)*nx+(a[2]-z)*nz;
    if(band===3)assert.equal(ny,127);
    else assert.ok(band===4?dot<0:dot>0);
  }
  assert.equal(cleats.length,2);
  assert.equal(pads.length,2);
  for(const [a,b] of cleats){
    const points=new Set();
    for(const k of I.slice(300,444)){
      const p=P.subarray(k*3,k*3+3);
      if(Math.hypot(p[0]-a,p[2]-b)<.037&&p[1]>.49&&p[1]<.585)points.add(p.join());
    }
    assert.equal(points.size,3);
  }
  for(const [a,b] of pads){
    const [s,t]=boat.point(0,0);
    const [U,V]=boat.point(1,0);
    const near=Math.abs((a-s)*(U-s)+(b-t)*(V-t))-.086;
    assert.ok(near>.78&&near<.8);
  }
});
