import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {metroAApproach,metroAHeight} from '../metro-a-approach.js';

W.setData(data);W.prepRoads();
const A=W.metroSite.portals[0],P=A.point;
const height=(u,v)=>metroAHeight(...P(u,v),W.ground,A);
const coords=(x,z)=>{
  const c=Math.cos(A.angle),s=Math.sin(A.angle);
  x-=A.front[0];z-=A.front[1];
  return [x*c-z*s,x*s+z*c];
};
test('Exit A follows the three granite treads, then releases the walker onto the north footway',()=>{
  const base=W.ground(...A.front);
  for(const [v,y] of [[1,.46],[1.8,.355],[2.3,.25],[2.7,.145],[3,.126]])
    assert.ok(Math.abs(height(0,v)-base-y)<.001);
  for(const [u,v] of [[0,13],[5,1],[0,-1],[-15.75,5]])
    assert.equal(height(u,v),undefined);
  assert.equal(metroAHeight(...P(0,1),W.ground,{...A,way:0}),undefined);
  assert.equal(metroAHeight(...P(0,1),W.ground,null),undefined);
});

test('Exit A planters and bollard clear path 565, with the same paved turn for touch and desktop',()=>{
  const solids=[],signs=[],quads=[],boxes=[];
  metroAApproach({ground:W.ground,mats:{},lin:W.lin,buf:()=>({quad:(...q)=>quads.push(q)}),
    solid:(x,z,w,d)=>solids.push([...coords(x,z),w,d]),sign:(...s)=>signs.push(s),
    box:(...b)=>boxes.push(b),cyl(){}},A);
  assert.equal(signs.length,2);
  assert.equal(solids.length,3);
  assert.ok(boxes.length*12+quads.length*2<960);
  const points=W.roads[565].p.map(p=>coords(...p));
  assert.ok(Math.abs(points[2][0]+14.84)<.05);
  for(let i=1;i<points.length;i++){
    const [u,v]=points[i-1],[U,V]=points[i];
    for(let j=1;j<=80;j++){
      const a=u+(U-u)*j/80,b=v+(V-v)*j/80;
      assert.ok(Number.isFinite(height(a,b)));
      assert.ok(solids.every(([x,z,w,d])=>Math.abs(x-a)>w/2+.85||Math.abs(z-b)>d/2+.85));
    }
  }
});
