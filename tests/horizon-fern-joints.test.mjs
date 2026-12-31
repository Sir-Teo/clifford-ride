import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {trails,fernLift} from '../horizon-fern-plan.js';
import {fernPaving} from '../horizon-fern.js';

W.setData(data);
test('narrow stone bands bridge both edges of the path without a step',()=>{
  let samples=0,bands=0;
  const ground=(x,z)=>{samples++;return W.ground(x,z)};
  const stone={quad(a,b,c,d,n){
    if(n[1]!==1||Math.hypot(b[0]-a[0],b[2]-a[2])<1)return;
    bands++;
    const width=Math.hypot(c[0]+d[0]-a[0]-b[0],c[2]+d[2]-a[2]-b[2])/2;
    assert.ok(width>.09&&width<.12);
    for(const [x,y,z] of [a,b,c,d]){
      const level=W.ground(x,z)+fernLift(x,z);
      assert.ok(Math.abs(y-level)<.003);
    }
  }};
  fernPaving({ground,buf:()=>stone,box(){},walls:[]});
  assert.equal(samples,trails.reduce((n,t)=>n+6*t.rows.length,0));
  assert.equal(bands,8);
});
