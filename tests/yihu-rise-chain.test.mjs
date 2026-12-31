import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {segmentDistance} from '../navigation.js';
import {risePoint} from '../yihu-rise-plan.js';
import {yihuRise} from '../yihu-rise.js';

W.setData(raw);W.prepRoads();
test('the four weighted posts at 12座 hold a chain on the kerb side of the island',()=>{
  const walls=[],spans=[],weights=[];
  const noop=()=>{};
  yihuRise({...W,mats:{},walls,solid:noop,cyl:noop,ball:noop,
    box(m,x,y,z,w){if(w===.293)weights.push([x,z])},
    buf:m=>({quad(a,b,c,d,n,uv,col){
      if(m==='metal'&&col[0]===.534&&n[1]===0)spans.push([a,b]);
    }})});
  assert.equal(spans.length,18);
  for(let j=0;j<3;j++){
    const [x,z]=risePoint(190.78+j*2.99,3.218),[X,Z]=risePoint(190.78+(j+1)*2.99,3.218);
    for(const [a,b] of [[x,z],[X,Z]])assert.ok(weights.some(([A,B])=>Math.hypot(A-a,B-b)<.001));
    assert.ok(walls.some(([a,b,c,d])=>Math.hypot(a-x,b-z,c-X,d-Z)<.001));
    const pieces=spans.slice(j*6,j*6+6);
    const first=pieces[0][0],mid=pieces[2][1],end=pieces[5][1];
    assert.ok(Math.abs(mid[1]-(first[1]+end[1])/2+.1425)<1e-6);
    for(const p of pieces.flat()){
      assert.ok(segmentDistance(p[0],p[2],[x,z],[X,Z])<.001);
      assert.ok(W.roadGap(p[0],p[2])>.25);
    }
  }
  for(let s=188.8;s<=201;s+=.25)
    for(const [a,b,c,d] of walls)assert.ok(segmentDistance(...risePoint(s,1.86),[a,b],[c,d])>1.2);
});
