import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {fuyiIsland} from '../fuyi-island.js';

W.setData(data);
W.prepRoads();
const walls=[],boxes=[],mesh={},island=W.roads[648];
fuyiIsland({...W,walls,box:(...b)=>boxes.push(b),buf:m=>mesh[m]??=new W.Buf()});

test('the circular bed and chevrons stay inside the lawn and clear of the pavement',()=>{
  const estate=W.pts(data.estate[0]);
  assert.equal(island.p[0].join(),'-495.9,849.8');
  assert.equal(walls.length,22);
  for(let i=0;i<20;i++)assert.deepEqual(walls[i].slice(2),walls[(i+1)%20].slice(0,2));
  for(const {P,nv} of Object.values(mesh))for(let j=0;j<nv;j++){
    const x=P[j*3],y=P[j*3+1],z=P[j*3+2],h=y-W.ground(x,z);
    assert.ok(h>-.14&&h<.92);
    assert.ok(W.inside(estate,x,z));
    assert.ok(W.roadGap(x,z)>2.45);
  }
  assert.ok(Object.values(mesh).reduce((n,b)=>n+b.ni/3,12*boxes.length)<800);
});

test('both arrows face incoming traffic on the west and north approaches',()=>{
  const plates=boxes.filter(b=>b[4]>1);
  assert.equal(plates.length,2);
  assert.ok(Math.sin(plates[0][8])<-.99&&Math.cos(plates[1][8])<-.95);
  assert.equal(mesh.white.ni/6,26);
  assert.equal(mesh.metal.ni/6,4);
  for(const {x,z} of plates.map(([,x,,z])=>({x,z}))){
    assert.ok(Math.hypot(x+482.9,z-849.8)>5.5);
  }
});
