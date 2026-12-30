import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,lin} from '../world.js';
import {figures,mosaicPool} from '../elite-pool.js';

test('the pool figures share painted rings and each head closes at a single crown',()=>{
  const b=new Buf();
  mosaicPool({base:0,buf:()=>b,lin,quad(){},block(){},atGround:()=>0});
  const {P,I,nv,ni}=b;
  assert.ok(nv<=116*figures.length);
  assert.equal(ni/3,174*figures.length);
  for(const [x,z,h] of figures){
    const poles=[];
    for(let i=0;i<nv;i++)if(Math.hypot(P[3*i]-x,P[3*i+2]-z)<.1&&
      Math.abs(P[3*i+1]-.443-h)<.0001)poles.push(i);
    assert.equal(poles.length,1);
    assert.equal(I.subarray(0,ni).filter(k=>k===poles[0]).length,10);
  }
  for(let i=0;i<ni;i+=3){
    const tri=I.subarray(i,i+3);
    assert.ok(tri.every(k=>k<nv));
    assert.equal(new Set(tri).size,3);
  }
});
