import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {officeBank} from '../office-bank.js';

W.setData(data);
W.prepRoads();
test('the west canopy clears the bank walk and the paired doors open onto the break in the planting',()=>{
  const boxes=[],labels=[],pave=new W.Buf(),lights=new W.Buf();
  officeBank({...W,box:(...q)=>boxes.push(q),sign:(...q)=>labels.push(q),
    buf:m=>m==='officeLED'?lights:pave},28.9);
  assert.equal(labels[0][0][0],'中国银行');
  assert.equal(labels[0][4],-Math.PI/2);
  assert.equal(boxes.filter(([m])=>m==='conventionGlass').length,15);
  for(const [,x,y,z,w,h,d] of boxes){
    assert.ok([x,y,z,w,h,d].every(Number.isFinite));
    if(x-w/2<629.5)assert.ok(y>W.ground(x,z)+4);
  }
  assert.equal(lights.ni,10*6);
  assert.equal(pave.ni,35*6);
});
