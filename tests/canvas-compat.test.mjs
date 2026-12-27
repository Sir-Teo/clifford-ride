import test from 'node:test';
import assert from 'node:assert/strict';
import {ensureRoundRect} from '../canvas-compat.js';

test('preserve native path drawing where supported',()=>{
  const roundRect=()=>{};
  ensureRoundRect(Object.freeze({roundRect}));
});

test('a missing roundRect still draws a closed track with semicircular ends',()=>{
  const ops=[];
  const proto=Object.fromEntries(['moveTo','arcTo','rect','closePath'].map(
    name=>[name,(...args)=>ops.push([name,...args])]));
  ensureRoundRect(proto);
  const g=Object.create(proto);
  g.roundRect(2,3,10,24,20);
  assert.deepEqual(ops,[
    ['moveTo',7,3],
    ['arcTo',12,3,12,27,5],
    ['arcTo',12,27,2,27,5],
    ['arcTo',2,27,2,3,5],
    ['arcTo',2,3,12,3,5],
    ['closePath'],['moveTo',2,3]
  ]);
  g.roundRect(1,2,4,5,0);
  assert.deepEqual(ops.at(-1),['rect',1,2,4,5]);
});
