import test from 'node:test';
import assert from 'node:assert/strict';
import {courtWindows} from '../school-court-wing.js';
import {lin} from '../mesh-buffer.js';

for(const curtains of [true,false])test('east court sashes open on two different tiers, curtains='+curtains,()=>{
  const faces=[];
  let triangles=0;
  courtWindows({ground:()=>-.085,lin,mats:curtains?{academyPane:{},academyQuiet:{}}:{},
    box(){triangles+=12},solid(){},buf:m=>({quad(a,b,c,d,n,uv){
      triangles+=2;
      faces.push({m,a,b,c,d,n,uv});
    }})},{top:24});
  const tilted=faces.filter(({n})=>n[1]>0&&n[2]<0);
  const open=tilted.filter(({m})=>m!=='white');
  const low=open.filter(({a})=>a[1]<1.1);
  assert.equal(low.length,4);
  for(const {m,a,uv} of low){
    assert.ok(Math.abs(a[0]-380.28)<3);
    assert.equal(m,curtains?'academyQuiet':'foyer');
    if(curtains)assert.equal(uv[1][0]-uv[0][0],.125);
  }
  assert.equal(open.filter(({a})=>a[1]>1.6&&a[1]<1.8&&a[0]>385).length,3);
  assert.equal(tilted.length,3*open.length+1);
  assert.equal(faces.filter(({n})=>Math.abs(n[1])===1).length,60);
  assert.ok(triangles<=3302);
});
