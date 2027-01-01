import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {half,tileUV,splitWide} from '../pack-geometry.js';
import {fineBins} from '../static-range.js';

test('half floats round to nearest and keep whole tiles exact',()=>{
  for(const v of [0,1,-1,.5,2,7,-31,.3333,-2.71,15.999,.00003])
    assert(Math.abs(T.DataUtils.fromHalfFloat(half(v))-v)<=Math.max(2**-25,Math.abs(v)*2**-11),String(v));
  assert.equal(T.DataUtils.fromHalfFloat(half(-31)),-31);
});

test('each connected patch moves by whole tiles and reserved codes stay put',()=>{
  const make=(...origins)=>{
    const g=new T.BufferGeometry(),uv=origins.flatMap(([u,v])=>[u,v,u+1.25,v,u+1.25,v+.5,u,v+.5]);
    g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
    g.setIndex(origins.flatMap((_,i)=>[0,1,2,0,2,3].map(k=>k+4*i)));
    return [g,uv];
  };
  const [g,before]=make([2900.25,-811.5],[3.5,2],[-.4,.1]);
  assert(tileUV(g,[]));
  const {uv}=g.attributes;
  assert(uv.isFloat16BufferAttribute);
  for(let q=0;q<3;q++){
    const shift=k=>before[8*q+k]-T.DataUtils.fromHalfFloat(uv.array[8*q+k]);
    for(let k=0;k<8;k++){
      assert(Math.abs(shift(k)-Math.round(shift(k)))<1/512);
      assert(Math.abs(shift(k)-shift(k%2))<1/512);
    }
  }
  assert.equal(tileUV(make([4096,0])[0],[],4092),false);
  const wide=make([0,0])[0];
  wide.attributes.uv.array[2]=90;
  assert.equal(tileUV(wide,[]),false);
});

test('a wide batch splits into 16-bit pieces with every triangle once and quads intact',()=>{
  const n=40000,p=new Float32Array(12*n),index=new Uint32Array(6*n);
  const colour=new T.InterleavedBuffer(new Uint8Array(16*n),4);
  for(let q=0;q<n;q++){
    const x=q*7919%500,z=q*104729%500;
    p.set([x,0,z,x+1,0,z,x+1,1,z,x,1,z],12*q);
    index.set([0,1,2,0,2,3].map(k=>k+4*q),6*q);
    for(let i=0;i<16;i++)colour.array[16*q+i]=q>>(8*(i%3));
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(p.slice(),3));
  g.setAttribute('color',new T.InterleavedBufferAttribute(colour,3,0,true));
  g.setIndex(new T.BufferAttribute(index,1));
  g.computeBoundingBox();
  const parts=splitWide(g,fineBins,[]),seen=new Uint8Array(n);
  assert(parts.length>=3&&parts.length<=4);
  for(const {attributes:{position,color},index:i} of parts){
    assert(i.array instanceof Uint16Array);
    assert(position.count<=65535);
    for(let k=0;k<i.count;k+=6){
      const a=i.array[k];
      assert.deepEqual([...i.array.subarray(k,k+6)],[a,a+1,a+2,a,a+2,a+3]);
      const c=color.data.array,q=c[4*a]+256*c[4*a+1]+65536*c[4*a+2];
      seen[q]++;
      assert.deepEqual([...position.array.subarray(3*a,3*a+12)],[...p.subarray(12*q,12*q+12)]);
    }
  }
  assert(seen.every(v=>v===1));
});
