import assert from 'node:assert/strict';
import test from 'node:test';
import {Buf,lin,inside} from '../world.js';
import {teachingWing,campusFloor,lakesideLift} from '../lakeside-site.js';
import {playground} from '../lakeside-roof.js';
const y=campusFloor+11.04,track=campusFloor-.16;
const batches={},boxes=[],posts=[];
playground({lin,solid:()=>{},buf:m=>batches[m]??=new Buf(),box:(...args)=>boxes.push(args),cyl:(m,...args)=>{if(m==='metal')posts.push(args)}});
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

test('both ends of every side diagonal meet a continuous chord above the track',()=>{
  const rails=boxes.filter(([m,,,,w])=>m==='metal'&&w===46);
  assert.equal(rails.length,15);
  assert.equal(posts.length,18);
  for(const [x,h,z,r,H] of posts){
    assert.ok(boxes.some(([,X,Y,Z,w,height,d])=>x===X&&z===Z&&w===d&&w>2*r&&
      Math.abs(Y-track-.064)<.001&&Y+height>=h));
    assert.ok(rails.some(([,,Y,Z,,height])=>Z===z&&h+H>=Y&&h+H<=Y+height));
  }
  let joints=0;
  for(const [m,,h,z,w,H,,,,,rz] of boxes){
    if(m!=='metal'||!rz)continue;
    for(const side of [-1,1]){
      const end=h+H/2+side*w/2*Math.sin(rz);
      assert.ok(rails.some(([,,Y,Z,,height])=>Z===z&&end>=Y&&end<=Y+height));
      joints++;
    }
  }
  assert.equal(joints,256);
});

test('the continuous turf and lane markings face up and clear the supporting slab',()=>{
  const slab=boxes.find(([m,,,,w])=>m==='plain'&&w===46);
  assert.ok(slab[2]+slab[5]<track+.064);
  for(const B of [batches.plain,batches.white]){
    const {I,P,ni}=B,vertices=new Set();
    let area=0;
    for(let i=0;i<ni;i+=3){
      const [a,b,c]=I.subarray(i,i+3);
      if(P[a*3+1]>track+.09)continue;
      const [x,,z]=P.subarray(a*3,a*3+3);
      const cross=(P[b*3+2]-z)*(P[c*3]-x)-(P[b*3]-x)*(P[c*3+2]-z);
      assert.ok(cross>0);
      vertices.add(a).add(b).add(c);
      area+=cross/2;
    }
    if(B===batches.plain){
      assert.ok(Math.abs(area-46*8.31)<.01);
      assert.equal(vertices.size,24*9);
    }
  }
});
