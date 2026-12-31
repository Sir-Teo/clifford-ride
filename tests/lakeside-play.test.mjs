import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import {Buf,lin} from '../world.js';
import {climbingFrame} from '../lakeside-play.js';
import {campusFloor} from '../lakeside-site.js';

test('the front playground has a round saucer and two toothed shades above the decks',()=>{
  const sheet=new Buf(),posts=new Buf(false),masts=[];
  climbingFrame({lin,mats:{},buf:m=>m==='schoolChute'?sheet:posts,box(){},solid(){},
    cyl(m,x,y,z,r,h){if(r===.061)masts.push({x,y:y+h,z})}});
  assert.equal(masts.length,3);
  const {P,N,I,C,ni}=sheet;
  const totals=[0,0,0],radii=masts.map(()=>new Set());
  for(let i=0;i<ni;i+=3){
    const j=I[i];
    if(P[j*3+1]<campusFloor+3)continue;
    const [a,b,c]=Array.from(I.subarray(i,i+3),k=>new Vector3().fromArray(P,3*k));
    const normal=new Vector3().fromArray(N,4*j);
    assert.ok(b.sub(a).cross(c.sub(a)).dot(normal)>0);
    const k=masts.findIndex(({x,z})=>Math.hypot(a.x-x,a.z-z)<.87);
    assert.ok(k>=0);
    totals[k]++;
    const {x,y,z}=masts[k];
    if(normal.y===127){
      assert.ok(a.y>y&&a.y-y<.01);
      const u=I[i+1]*3;
      radii[k].add(Math.round(Math.hypot(P[u]-x,P[u+2]-z)*1000));
      const [r,g,b]=C.subarray(j*4,j*4+3);
      assert.ok(k===0?r>g*2:k===1?r>g&&g>b:b>g&&g>r);
    }
  }
  assert.deepEqual(totals,[112,208,208]);
  assert.deepEqual(radii.map(s=>[...s].sort()),[[842],[721,865],[721,865]]);
});
