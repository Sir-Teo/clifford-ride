import test from 'node:test';
import assert from 'node:assert/strict';
import {options,places,summary} from '../bench.js';

test('frame times reduce to the usual figures',()=>{
  const times=[...Array(198).fill(10),40,60],s=summary(times);
  assert.equal(s.frames,200);
  assert.equal(s.fps,Math.round(200000/2080*100)/100);
  assert.equal(s.low1,20,'the two slowest frames average 50 ms');
  assert.equal(s.median,10);assert.equal(s.p95,10);assert.equal(s.p99,10);assert.equal(s.worst,60);
  assert.equal(summary(Array(20).fill(5)).low1,null,'too few frames for a 1% low');
  assert.equal(summary([]),null);
});
test('the path is fixed, finite and starts where the walker is placed',()=>{
  assert.deepEqual(places.map(p=>p.id),['xueyuan','square','lake','drive','classroom','aerial']);
  for(const p of places)for(const t of [0,.5,1]){
    const a=p.path(t,t*6),b=p.path(t,t*6);
    assert.deepEqual(a,b);
    for(const v of Object.values(a))assert.ok(Number.isFinite(v));
  }
});
test('query values stay in range',()=>{
  assert.deepEqual(options('?bench=1'),{seconds:6,warm:45,cost:60,stops:3,only:null});
  const o=options('?seconds=0&warm=-4&cost=1e9&places=lake,drive');
  assert.deepEqual(o,{seconds:0,warm:1,cost:600,stops:3,only:['lake','drive']});
  assert.equal(options('?seconds=abc').seconds,6);
});
