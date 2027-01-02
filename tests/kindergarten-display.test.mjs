import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,lin} from '../mesh-buffer.js';
import {makeKindergarten} from '../school-kindergarten.js';

for(const compact of [true,false])test('two rows of sheets flank the awards bay on the right, compact='+compact,()=>{
  const panes=[],clips=[];
  class Capture extends Buf{
    quad(a,b,c,d,...args){
      if(a[2]>-59.2&&a[2]<-59&&a[1]<2){
        const width=b[0]-a[0];
        if(Math.abs(width-.248)<1e-6)panes.push([a,b,c]);
        if(Math.abs(width-.048)<1e-6)clips.push([a,b,c]);
      }
      super.quad(a,b,c,d,...args);
    }
  }
  const cells={};
  makeKindergarten({compact,lin,ground:()=>-.081,patch(){},box(){},solid(){},cyl(){},sign(){},
    buf:m=>cells[m]??=new Capture()});
  assert.equal(panes.length,12);
  assert.equal(clips.length,12);
  assert.equal(new Set(panes.map(([a])=>Math.round(a[1]*2))).size,2);
  assert.equal(new Set(panes.map(([a])=>Math.round((a[0]-359.576)/.56))).size,6);
  for(const [a,b,c] of panes){
    assert.ok(a[0]>359&&b[0]<364);
    assert.ok(clips.some(([l,r,t])=>Math.abs(l[0]+r[0]-a[0]-b[0])<1e-6&&
      l[1]<c[1]&&t[1]>c[1]&&l[2]>a[2]));
  }
});
