import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {compactKangyiBasin,joinKangyiApproach} from '../kangyi-apron.js';

W.setData(data);
W.prepRoads();

test('both one-way branches of the fountain have exact, graded junctions on 青怡路',()=>{
  const roads=W.roads,a=roads[85],ring=roads[447],inbound=roads[617],outbound=roads[618];
  const joins=(r,p)=>r.p.some(([x,z])=>x===p[0]&&z===p[1]);
  assert.ok(joins(a,inbound.p[0])&&joins(ring,inbound.p.at(-1)));
  assert.ok(joins(ring,outbound.p[0])&&joins(a,outbound.p.at(-1)));
  assert.equal(outbound.one,1);
  assert.ok(Math.abs(outbound.p.at(-1)[0]+300.6)<.1);
  for(const r of [a,inbound,outbound]){
    assert.equal(r.p.length,r.L.length);
    let length=0;
    r.p.forEach(([x,z],i)=>{
      if(i)length+=Math.hypot(x-r.p[i-1][0],z-r.p[i-1][1]);
      assert.ok(Math.abs(length-r.L[i])<1e-9);
    });
    assert.ok(Math.abs(length-r.len)<1e-9);
  }
  const copy=structuredClone([a,outbound]);
  joinKangyiApproach(roads);
  assert.deepEqual([a,outbound],copy);
  assert.doesNotThrow(()=>joinKangyiApproach([]));
});

test('compact fountain retains the full rim, stays inside the roundabout and uses six turned parts',()=>{
  const walls=[],parts=[],buffers=[];
  compactKangyiBasin({ground:W.ground,walls,at:()=>null,cyl:(...args)=>parts.push(args),
    put:(m,g)=>buffers.push(g),water:g=>buffers.push(g)});
  assert.equal(parts.length,6);
  assert.equal(walls.length,16);
  assert.equal(buffers.length,2);
  assert.ok(buffers.reduce((n,g)=>n+g.index.count/3,0)<=288);
  for(const [x,z] of walls){
    assert.ok(Math.abs(Math.hypot(x+247.4,z-483.8)-8.5)<1e-9);
    for(const [u,v] of W.roads[447].p)assert.ok(Math.hypot(x-u,z-v)>5.8);
  }
});
