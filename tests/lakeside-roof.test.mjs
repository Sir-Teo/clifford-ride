import assert from 'node:assert/strict';
import test from 'node:test';
import {Buf,lin,inside} from '../world.js';
import {teachingWing,campusFloor,lakesideLift} from '../lakeside-site.js';
import {playground} from '../lakeside-roof.js';
const y=campusFloor+11.04,track=campusFloor-.16;
const batches={},boxes=[];
playground({lin,solid:()=>{},buf:m=>batches[m]??=new Buf(),box:(...args)=>boxes.push(args),cyl:()=>{}});
test('the five marked sprint lanes and twenty colour wedges stay on the ground beside the classroom windows',()=>{
  const {P,I,nv,ni}=batches.white;
  let lanes=0,wedges=0;
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=I.subarray(i,i+3);
    if(Math.abs(P[3*a+1]-track-.085)<.0001)wedges++;
    if(Math.abs(P[3*a]-P[3*b])>42&&Math.abs(P[3*a+2]-P[3*b+2])<.001)lanes++;
    for(const k of [a,b,c]){
      const [x,h,z]=P.subarray(3*k,3*k+3);
      assert.ok(k<nv&&!inside(teachingWing,x,z));
      assert.equal(lakesideLift(x,z),.064);
      assert.ok(h>track+.064&&h<track+.086);
    }
  }
  assert.equal(lanes,6);
  assert.equal(wedges,20);
});
test('steel stays inside the school envelope and short ropes clear the sprint lanes',()=>{
  let webs=0;
  for(const [m,x,h,z,w,H,d,,yaw,rx,rz] of boxes){
    assert.ok(h+H<=y+3.751001);
    if(z>680)continue;
    assert.ok(x-w/2>=695&&x+w/2<=744);
    if(m==='metal'&&(rx||rz))webs++;
    if(h>track+.09&&h<y-.6)assert.ok(z<672.6||z>678.34);
  }
  assert.equal(webs,218);
  assert.ok(boxes.some(([,x,h,z,w,H,d])=>x===726.82&&z===717&&d===14&&w===2.38));
});
