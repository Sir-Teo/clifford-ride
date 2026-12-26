import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,lin} from '../world.js';
import {elephant} from '../huoli-elephants.js';

function statue(scale,angle=0,base=20){
  const b=new Buf();
  elephant({lin,buf:k=>{assert.equal(k,'white');return b}},0,0,angle,scale,base);
  return b;
}

test('the lead figure holds its trunk high while the smaller one curls it under',()=>{
  for(const [scale,raised] of [[1.04,true],[.74,false]]){
    const base=19.71,b=statue(scale,0,base);
    let feet=0,high=0,low=0,ledge=0;
    for(let i=0;i<b.nv;i++){
      const x=b.P[3*i]/scale,y=(b.P[3*i+1]-base)/scale,z=b.P[3*i+2]/scale;
      if(y<0)ledge=Math.max(ledge,Math.hypot(x,z));
      if(y>.03&&y<.065&&Math.abs(z)<.56&&Math.abs(x)<1.29)
        feet|=1<<((x>0?2:0)+(z>0?1:0));
      if(x>1.86&&Math.abs(z)<.2){
        if(y>3.5)high++;
        if(y>.36&&y<1)low++;
      }
    }
    assert.ok(ledge>2&&ledge<2.6);
    assert.equal(feet,15);
    assert.equal(high>0,raised);
    assert.equal(low>0,!raised);
  }
});

test('the two sculptures have closed sweeps, unit normals and a bounded triangle count',()=>{
  for(const b of [statue(1.04,.41),statue(.74,.54)]){
    assert.ok(b.ni<15000*3);
    const edges=new Set();
    for(let i=0;i<b.nv;i++){
      assert.ok(b.P.subarray(i*3,i*3+3).every(Number.isFinite));
      assert.ok(Math.abs(Math.hypot(...b.N.subarray(i*4,i*4+3))-127)<1);
    }
    for(let i=0;i<b.ni;i+=3)for(let j=0;j<3;j++){
      const a=b.I[i+j],c=b.I[i+(j+1)%3];
      assert.ok(a!==c&&a<b.nv&&c<b.nv);
      edges.add(a*b.nv+c);
    }
    assert.equal(edges.size,b.ni);
    for(const k of edges)assert.ok(edges.has((k%b.nv)*b.nv+Math.floor(k/b.nv)));
  }
});
