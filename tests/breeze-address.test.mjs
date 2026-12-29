import test from 'node:test';
import assert from 'node:assert/strict';
import {atBreezeStreet,corner} from '../breeze-kerb.js';

test('the street label covers the zebra and east pavement only on the photographed stretch',()=>{
  for(const p of [[47.35,-5.9],[47.35,0],[25.63,12.86],[14.8,11.2],[106.8,11.2]])
    assert.ok(atBreezeStreet(...corner(...p)));
  for(const p of [[47.35,-10],[14.8,16.1],[150,0],[0,0]])
    assert.ok(!atBreezeStreet(...corner(...p)));
  assert.ok(!atBreezeStreet(0,0));
});
