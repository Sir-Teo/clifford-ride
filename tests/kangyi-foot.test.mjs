import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex} from '../navigation.js';
import {kangyiWalk} from '../kangyi-foot.js';

W.setData(data);
W.prepRoads();
const {nearRoad}=roadIndex(W.roads);

test('villa camera landings follow the public 福怡路 pavement east of the garden rail',()=>{
  for(const [a,b] of [[-506,367],[-510,391],[-512,413],[-507,461]]){
    const [x,z]=kangyiWalk(a+1e-8,b-1e-8);
    assert.ok(Math.abs(z-b)<=3);
    assert.ok(x> -504.32);
    const n=nearRoad(x,z);
    assert.equal(n.r.i,649);
    assert.ok(n.e>2.6&&n.e<3.1);
    assert.equal(kangyiWalk(a,b+.1),undefined);
  }
});

test('the pool camera stays north of the corner and looks across the fenced water',()=>{
  const [x,z,h]=kangyiWalk(-171,502),n=nearRoad(x,z);
  assert.equal(n.r.i,619);
  assert.ok(n.e>0&&n.e<2.4&&x> -174.5&&z<492.6);
  assert.ok(Math.hypot(x+189+18*Math.sin(h),z-502-18*Math.cos(h))<.2);
  for(const a of [[-171,501.98],[-180,502],[-193,505],[-499,390],[-513,461]])
    assert.equal(kangyiWalk(...a),undefined);
});
