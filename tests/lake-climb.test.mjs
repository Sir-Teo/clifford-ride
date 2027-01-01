import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};

test('the bank, coping and two guard rails face out even at widened mitres on 713',()=>{
  W.setData(data);
  W.prepRoads();
  const walk=W.roads[713];
  W.roads.splice(0,W.roads.length,walk);
  W.makeRoads([],false);
  const {P,N,I,ni}=W.buf('plain',555,725);
  assert.equal(W.walls.length,176);
  assert.equal(ni/3,5488);
  const point=i=>new Vector3().fromArray(P,3*i);
  let caps=0;
  for(let i=0;i<ni;i+=3){
    const a=point(I[i]),b=point(I[i+1]),c=point(I[i+2]);
    const n=new Vector3().fromArray(N,4*I[i]);
    assert.ok(b.sub(a).cross(c.sub(a)).dot(n)>0,'reversed face at '+a.toArray());
    // Only the projecting handrail needs square end faces.
    if(i%6===0&&Math.abs(point(I[i+1]).distanceTo(a)-.088)<.001&&
      Math.abs(point(I[i+5]).distanceTo(a)-.088)<.001)caps++;
  }
  assert.equal(caps,20);
});
