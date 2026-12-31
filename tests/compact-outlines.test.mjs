import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {packOutlines} from '../tools/pages/outlines.mjs';
import {unpackOutlines} from '../compact-outlines.js';

test('Pages restores every compact outline, elevation and optional field in survey order',()=>{
  const source=readFileSync(new URL('../data/compact.json',import.meta.url));
  const outlines=JSON.parse(source);
  const {buildings}=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
  const wire=JSON.stringify(packOutlines(outlines,buildings));
  assert.ok(gzipSync(wire).length<gzipSync(source).length/3);
  assert.deepEqual(unpackOutlines(JSON.parse(wire),buildings),outlines);
});

test('survey references and translated shapes have independent point storage',()=>{
  const ring=[-10,0,20,0,20,40];
  const buildings=[[0,0,0,'',ring]];
  const outline=x=>({p:[[x,0],[x+3,0],[x+3,4]],lo:1.21,top:3.14,st:0,floors:1});
  const source=[outline(4),outline(-1),outline(-200),outline(-1)];
  const packed=packOutlines(source,buildings);
  assert.equal(packed.shapes.length,1);
  const rows=unpackOutlines(packed,buildings);
  rows[0].p[0][0]=19;rows[1].p[0][0]=23;
  assert.equal(rows[2].p[0][0],-200);
  assert.equal(rows[3].p[0][0],-1);
  assert.equal(ring[0],-10);
  assert.deepEqual(unpackOutlines(packed,buildings),source);
});

test('the Pages build refuses sub-centimetre rounding',()=>{
  const outline={p:[[0,0],[1,0],[1,1]],lo:3,top:8,st:2};
  assert.throws(()=>packOutlines([{...outline,top:8.001}],[]),assert.AssertionError);
  assert.throws(()=>packOutlines([{...outline,p:[[0,0],[1,0],[1,1.001]]}],[]),assert.AssertionError);
});
