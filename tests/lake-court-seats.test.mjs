import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import {Buf,lin} from '../mesh-buffer.js';
import {segmentDistance} from '../navigation.js';
import {courtY} from '../lake-court-plan.js';
import {courtSeats} from '../lake-court-seats.js';

const mesh=new Buf(),boxes=[],walls=[];
courtSeats({buf:()=>mesh,box:(...p)=>boxes.push(p),lin,walls});

test('three open tiers clear the baseline and all twelve legs meet the court and seat',()=>{
  assert.equal(boxes.length,3);
  assert.equal(mesh.ni/3+boxes.length*12,108);
  const at=i=>new Vector3().fromArray(mesh.P,3*i);
  for(const [j,[,x,y,z,w,h,d]] of boxes.entries()){
    assert.ok(z-d/2>505.05&&z+d/2<506.5&&h<.05);
    if(j){
      const prev=boxes[j-1];
      assert.ok(y-prev[2]>.25&&z-prev[3]>=d);
    }
    for(let i=j*48;i<(j+1)*48;i++){
      const p=at(i);
      assert.ok(Math.abs(p.x-x)<w/2&&Math.abs(p.z-z)<d/2);
      assert.ok(Math.abs(p.y-(i%4===0||i%4===3?courtY:y))<.00001);
    }
  }
  for(let i=0;i<mesh.ni;i+=3){
    const [a,b,c]=mesh.I.slice(i,i+3),p=at(a);
    const normal=new Vector3().fromArray(mesh.N,4*a);
    assert.ok(at(b).sub(p).cross(at(c).sub(p)).dot(normal)>0);
  }
});

test('both end barriers close the side gaps while keeping the south gate clear',()=>{
  assert.deepEqual(walls[0],[532.62,505.27,535.16,505.27]);
  for(const x of [532.62,535.16]){
    assert.ok(walls.some(([a,b,c,d])=>a===x&&c===x&&b===505.27&&506.5-d<.2));
  }
  for(const [a,b,c,d] of walls)for(let z=504;z<=507.7;z+=.1)
    assert.ok(segmentDistance(531.04,z,[a,b],[c,d])>1.5);
});
