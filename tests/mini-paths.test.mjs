import test from 'node:test';
import assert from 'node:assert/strict';
import {roadIndex,spatialHash} from '../navigation.js';
import {laneWidth} from '../kornville-lane.js';
import {miniRoadPaths,miniOutline} from '../mini-paths.js';
import {drawPool,isSchoolPool} from '../school-pool-map.js';
import {aisles,banks,laneX} from '../school-pool-stand.js';
import baked from '../data/map.json' with {type:'json'};

class Path {
  ops=[];
  moveTo(...p){this.ops.push(['M',...p])}
  lineTo(...p){this.ops.push(['L',...p])}
  closePath(){this.ops.push(['Z'])}
  rect(...p){this.ops.push(p)}
}
const original=globalThis.Path2D;
test.before(()=>{globalThis.Path2D=Path});
test.after(()=>{
  if(original)globalThis.Path2D=original;
  else delete globalThis.Path2D;
});

test('nearby roads share strokes without bridging gaps, repeating segments or losing width changes',()=>{
  const grid=spatialHash(24),paths=miniRoadPaths(grid);
  const add=(a,b,r)=>grid.put(a,-24,b,24,[[a,0],[b,0],r]);
  add(-630,-624,{w:5,c:5});add(-611,-608,{w:5,c:5});
  add(-600,-594,{w:10,c:5,widths:true});add(-580,-570,{w:6,c:9});
  add(-400,-395,{w:7,c:5});
  const near=paths(-599,0),roads=near.get(4);
  assert.deepEqual(roads.ops,[['M',-630,0],['L',-624,0],['M',-611,0],['L',-608,0]]);
  assert.equal(near.size,3);
  assert.ok(near.has(laneWidth(-597)*.8)&&near.has(1.5));
  assert.equal(paths(-577,12).get(4),roads);
  assert.notEqual(paths(-576,12).get(4),roads);
  assert.ok(paths(-552,12).has(7*.8));
  assert.equal(paths(0,0).size,0);
});

test('water islands and school roof rings remain separate closed subpaths',()=>{
  const o=[[1,1],[1,9],[9,9]],h=[[[2,4],[3,5],[2,6]]],water={o,h};
  const outline=miniOutline(water);
  assert.equal(outline,miniOutline(water));
  assert.deepEqual(outline.ops,[['M',1,1],['L',1,9],['L',9,9],['Z'],['M',2,4],['L',3,5],['L',2,6],['Z']]);
  assert.deepEqual(miniOutline({p:o}).ops,outline.ops.slice(0,4));
});

test('pool markings align with all starting blocks and both stair aisles remain open',()=>{
  assert.equal(baked.D.pools.filter(isSchoolPool).length,1);
  const paths=[],g={fillRect(){},fill(p){paths.push(p)},stroke(){}};
  drawPool(g,.95);
  assert.equal(paths.length,3);
  const [theatre,walls,seats]=paths;
  assert.deepEqual(theatre.ops.slice(0,2),[['M',345.65,-194],['L',378.65,-194]]);
  assert.equal(walls.ops.length,2);
  const blocked=(x,z)=>walls.ops.some(([l,t,w,d])=>x>=l&&x<=l+w&&z>=t&&z<=t+d);
  assert.ok(blocked(342.2,-211)&&blocked(376,-204.32));
  for(let x=339.2;x<=373.55;x+=.1)assert.ok(!blocked(x,-267.45));
  for(let z=-211;z<=-200.5;z+=.1)assert.ok(!blocked(379,z));
  assert.equal(seats.ops.length,banks.length);
  for(const z of aisles)for(const [,a,,d] of seats.ops)assert.ok(z<a||z>a+d);
  drawPool(g,5);
  assert.equal(paths[3],theatre);
  assert.equal(paths[4],walls);
  const [again,lines,blocks,rows]=paths.slice(5);
  assert.equal(again,seats);
  assert.equal(rows.ops.length,42);
  assert.equal(blocks.ops.length,16);
  for(let i=0;i<8;i++){
    const [x,,width]=lines.ops[3*i];
    assert.ok(Math.abs(x+width/2-laneX(i))<1e-6);
    for(const [u,,w] of blocks.ops.slice(i*2,i*2+2))assert.ok(Math.abs(u+w/2-laneX(i))<1e-6);
  }
});

test('64 lookups cover the full 15 by 15 road window at every sampled estate junction',()=>{
  const {roadH}=roadIndex(baked.roads);
  let calls=0;
  const paths=miniRoadPaths({...roadH,get(...args){calls++;return roadH.get(...args)}});
  const segmentKey=(a,b)=>a.join()+':'+b.join();
  const visited=new Set();
  for(const r of baked.roads){
    const [x,z]=r.p[0],i=Math.floor(x/24),j=Math.floor(z/24);
    if(visited.has(i+','+j))continue;
    visited.add(i+','+j);
    const want=new Set(),got=new Set();
    for(let u=i-7;u<=i+7;u++)for(let v=j-7;v<=j+7;v++)
      for(const [a,b] of roadH.get(u*24,v*24))want.add(segmentKey(a,b));
    calls=0;
    for(const {ops} of paths(x,z).values())for(let k=0;k<ops.length;k+=2)
      got.add(segmentKey(ops[k].slice(1),ops[k+1].slice(1)));
    assert.equal(calls,64);
    assert.deepEqual(got,want);
  }
  assert.ok(visited.size>300);
});
