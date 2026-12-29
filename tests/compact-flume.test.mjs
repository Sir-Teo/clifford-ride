import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,lin} from '../world.js';
import {clubFlume,flumeAt,flumeLength} from '../club-flume.js';

test('the compact slide keeps both curves, the level exit and the full colour breaks',()=>{
  const b=new Buf();
  let supports=0;
  clubFlume({compact:true,buf:()=>b,lin,box(){supports++},beam(){supports++}});
  assert.ok(b.ni/3+12*supports<1100);
  const rings=32*3;
  assert.equal(b.nv,6*rings);
  for(let i=0;i<rings;i++){
    const {x,y,z}=flumeAt((Math.floor(i/3)+i%3/2)*flumeLength/32);
    const v=i*18;
    for(const [j,c] of [x,y,z].entries())
      assert.ok(Math.abs((b.P[v+3+j]+b.P[v+6+j])*.5-c)<.0001);
    assert.ok(b.P[v+1]>y+.7&&b.P[v+10]>y+.7);
    // Duplicate endpoints only at the boundaries between colours.
    if(i&&i%3===0){
      assert.deepEqual(b.P.slice(v-18,v),b.P.slice(v,v+18));
      const offset=i*6*4;
      assert.notDeepEqual(b.C.slice(offset-24,offset-21),b.C.slice(offset,offset+3));
    }
  }
});
