import test from 'node:test';
import assert from 'node:assert/strict';
import {miniOutline} from '../mini-paths.js';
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
