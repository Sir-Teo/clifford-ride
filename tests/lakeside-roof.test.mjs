import assert from 'node:assert/strict';
import test from 'node:test';
import {Buf,lin,inside} from '../world.js';
import {teachingWing,campusFloor} from '../lakeside-site.js';
import {playground} from '../lakeside-roof.js';
const y=campusFloor+11.04;
const batches={},boxes=[];
playground({lin,buf:m=>batches[m]??=new Buf(),box:(...args)=>boxes.push(args),cyl:()=>{}});
test('the five marked sprint lanes and twenty colour wedges fit on the original roof',()=>{
  const {P,I,nv,ni}=batches.white;
  let lanes=0,wedges=0;
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=I.subarray(i,i+3);
    if(Math.abs(P[3*a+1]-y-.085)<.0001)wedges++;
    if(Math.abs(P[3*a]-P[3*b])>42&&Math.abs(P[3*a+2]-P[3*b+2])<.001)lanes++;
    for(const k of [a,b,c])assert.ok(k<nv&&inside(teachingWing,P[3*k],P[3*k+2]));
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
    if(h>y+.09&&h<y+3)assert.ok(z<672.6||z>678.34);
  }
  assert.ok(webs>250);
  assert.ok(boxes.some(([,x,h,z,w,H,d])=>x===726.82&&z===717&&d===14&&w===2.38));
});
