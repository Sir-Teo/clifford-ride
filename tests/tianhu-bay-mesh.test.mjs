import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {tianhuParking,tianhuBayLift} from '../tianhu-parking.js';

test('the three parking banks share corners while their open ends face out',()=>{
  W.setData(data);W.prepRoads();
  const kerb=new W.Buf(),paint=new W.Buf();
  tianhuParking({...W,buf:m=>m==='kerb'?kerb:paint});
  assert.equal(kerb.nv,16*4+6*4);
  assert.equal(paint.nv,16*4);
  let area=0;
  for(const buf of [kerb,paint]){
    const {P,N,I}=buf;
    for(let i=0;i<buf.ni;i+=3){
      const [a,b,c]=I.subarray(i,i+3);
      const [x,y,z]=[0,1,2].map(j=>P[3*b+j]-P[3*a+j]);
      const [u,v,w]=[0,1,2].map(j=>P[3*c+j]-P[3*a+j]);
      assert.ok((y*w-z*v)*N[4*a]+(z*u-x*w)*N[4*a+1]+(x*v-y*u)*N[4*a+2]>0);
      if(buf===kerb)area+=(z*u-x*w)/2;
    }
  }
  assert.ok(Math.abs(area-33*5.62)<.001);
  for(let i=0;i<paint.nv;i++){
    const [x,y,z]=paint.P.subarray(3*i,3*i+3);
    // Round the packed edge coordinate back onto the exact bay boundary.
    const lift=tianhuBayLift(Math.round(x*1000)/1000,z);
    assert.ok(lift>0&&Math.abs(y-W.ground(x,z)-lift-.009)<.0001);
  }
});
