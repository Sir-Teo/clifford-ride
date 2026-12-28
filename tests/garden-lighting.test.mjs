import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf} from '../world.js';
import {bakeGardenLight} from '../garden-lighting.js';

test('garden lights preserve packed colours and shade front, back and distant vertices',()=>{
  const b=new Buf();
  const vertices=[
    [0,0,0,0,1,0],[0,0,0,0,-1,0],[1.5,1,2,-1,0,0],
    [0,-5,0,0,1,0],[0,-5.01,0,0,1,0]
  ];
  for(const v of vertices)b.v(...v,0,0,.5,.75,.95);
  const colours=()=>Array.from(b.C.subarray(0,4*b.nv)).filter((_,i)=>i%4!==3);
  const original=colours();
  const bake=sources=>{
    bakeGardenLight(b,sources);
    assert.deepEqual(colours(),original);
    return vertices.map((_,i)=>b.C[4*i+3]);
  };
  // Original 16-bit light values. The last two samples are at and just
  // beyond the six-metre cutoff. Repeated lights saturate without wrapping.
  const lamp=[0,1,0];
  assert.deepEqual(bake([lamp]),[34341,11136,5536,0,0]);
  assert.deepEqual(bake([lamp,[-1,1,.3],[0,1,2]]),[57893,21384,30272,0,0]);
  assert.equal(bake([lamp,lamp])[0],65535);
  assert.deepEqual(bake([]),[0,0,0,0,0]);
});
