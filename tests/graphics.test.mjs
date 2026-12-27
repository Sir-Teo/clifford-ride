import assert from 'node:assert/strict';
import test from 'node:test';
import {compactMode,drawingRatio} from '../graphics.js';

const pc={memory:8,cores:12,hdr:true,maxTexture:8192};
test('default to compact before any large allocation on touch and modest devices',()=>{
  assert.equal(compactMode(pc),false);
  for(const change of [{coarse:true},{touches:5},{agent:'iPad'},{mobile:true},
    {cores:4},{cores:8},{cores:undefined},{maxTexture:4096},{memory:4},{memory:undefined},{hdr:false},{maxTexture:2048},
    {requested:'compact'},{interrupted:true}])
    assert.ok(compactMode({...pc,...change}),JSON.stringify(change));
  assert.equal(compactMode({...pc,memory:undefined,requested:'full'}),false);
  for(const change of [{hdr:false},{maxTexture:2048},{interrupted:true}])
    assert.ok(compactMode({...pc,...change,requested:'full'}));
});

test('screen targets fit the pixel and GPU budgets before first draw and across rotation',()=>{
  for(const compact of [false,true]){
    for(const [x,y] of [[390,844],[1366,1024],[2160,3840],[10000,200],[1,1]]){
      const r=drawingRatio(x,y,3,compact,4096);
      assert.ok(r>0&&r<=2);
      assert.ok(Math.floor(r*x)*Math.floor(r*y)<=(compact?800000:2600000));
      assert.ok(Math.max(x,y)*r<=4096);
      assert.equal(drawingRatio(y,x,3,compact,4096),r);
    }
  }
  assert.equal(drawingRatio(1920,1080,1,false,8192),1);
});
