import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {officeBank} from '../office-bank.js';

W.setData(data);
W.prepRoads();
test('the west canopy clears the bank walk and the paired doors open onto the break in the planting',()=>{
  const boxes=[],labels=[],trim=new W.Buf(),pave=new W.Buf(),lights=new W.Buf();
  officeBank({...W,box:(...q)=>boxes.push(q),sign:(...q)=>labels.push(q),
    buf:m=>m==='officeLED'?lights:m==='conventionHall'?trim:pave},28.9);
  assert.equal(labels[0][0][0],'中国银行');
  assert.equal(labels[0][4],-Math.PI/2);
  assert.equal(boxes.filter(([m])=>m==='conventionGlass').length,15);
  for(const [,x,y,z,w,h,d] of boxes){
    assert.ok([x,y,z,w,h,d].every(Number.isFinite));
    if(x-w/2<629.5)assert.ok(y>W.ground(x,z)+4);
  }
  assert.equal(lights.ni,10*6);
  assert.equal(pave.ni,35*6);
  // Both ring pulls stay on the glass side of the pedestrian strip.
  const rings=[0,0],y=W.ground(629.8,-931.06);
  for(let i=0;i<trim.nv*3;i+=3){
    const [x,h,z]=trim.P.slice(i,i+3);
    assert.ok(x>629.59&&x<629.72&&h>y+.08&&h<y+2.8);
    if(x>629.61)continue;
    const r=Math.hypot(h-y-1.167,Math.abs(z+931.06)-.69);
    assert.ok(Math.min(Math.abs(r-.15),Math.abs(r-.177))<.0001);
    rings[+(z> -931.06)]++;
  }
  assert.deepEqual(rings,[64,64]);
});
