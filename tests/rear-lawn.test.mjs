import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import outlines from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {academyLift,academyWall} from '../academy-site.js';
import {rearLawn} from '../rear-lawn.js';

W.setData(data);
W.prepRoads();

test('the back of Elementary has three glazed rows, a clear turn and an open kindergarten entry',()=>{
  const t=outlines.find(t=>t.academy===767);
  const cells={},boxes=[],solids=[];
  let cylinders=0;
  const trees=rearLawn({...W,tops:[t],mats:{academyVine:true},
    buf:m=>cells[m]??=new W.Buf(),
    solid:(...s)=>solids.push(s),sign(){},
    cyl:(m,x,y,z,r,h,c,n)=>{cylinders+=4*n},
    box:(m,x,y,z,w,h,d)=>boxes.push({x,y,z,w,h,d})});
  // Two lawn trees and the bush by the waste sorting point, which
  // replaces one ground-floor window in the corner bay.
  assert.equal(trees.filter(t=>t.k===0).length,2);
  assert.equal(trees.length,4);
  for(const [a,b] of [[[337.7,-125.5],[338,-78.7]],[[338,-78.7],[385.9,-79]]]){
    assert.ok(academyWall(767,a,b)&&academyWall(767,b,a));
  }
  assert.equal(cells.classroom.nv,4*(10*3-1+9*3-1));
  assert.equal(boxes.filter(p=>p.d===.48&&p.h===1.04).length,10);
  for(const p of boxes){
    if(Math.abs(p.x-346.5)<1.3+p.w/2&&Math.abs(p.z+78.75)<.5)
      assert.ok(p.y-W.ground(p.x,p.z)>3);
  }
  for(let i=0;i<=61;i++){
    const x=340.4+i/10;
    assert.equal(academyLift(x,-81,W.ground),.057);
    for(const [a,b,w,d] of solids)assert.ok(Math.abs(x-a)>w/2+.45||Math.abs(-81-b)>d/2+.45);
  }
  assert.equal(academyLift(346.5,-67,W.ground),.081);
  const cost=cylinders+boxes.length*12+Object.values(cells).reduce((n,B)=>n+B.ni/3,0);
  assert.ok(cost<8000,cost+' triangles');
});
