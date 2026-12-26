import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import {huoliModel,HUOLI_COUNT} from '../huoli-layout.js';
import source from '../data/world.json' with {type:'json'};

test('two phase II volumes sit inside the zone, with the annex to the north',()=>{
  const model=huoliModel(source);
  assert.equal(model.buildings.length,source.buildings.length+HUOLI_COUNT);
  assert.equal(HUOLI_COUNT,3);
  W.setData(source);W.prepRoads();
  const zone=W.pts(source.zones[37][3]);
  const additions=model.buildings.slice(source.buildings.length);
  assert.deepEqual(additions.map(b=>b[1]),[33,33,5]);
  for(const b of additions){
    const p=W.pts(b[4]);
    for(const [x,z] of p){
      assert.equal(W.inside(zone,x,z),b[0]===2);
      assert.ok(W.roadGap(x,z)>5);
    }
    assert.ok(!model.items.some(([X,Z])=>X>1520&&X<2200&&Z> -8300&&Z< -6000&&W.inside(p,X/10,Z/10)));
  }
  assert.equal(source.areas,model.areas);
  assert.equal(source.roads,model.roads);
  assert.equal(source.buildings[875],model.buildings[875]);
  assert.deepEqual(source.items.filter(a=>a[2]>=3),model.items.filter(a=>a[2]>=3));
});

test('skip existing structures and future revisions to the zone',()=>{
  const model=huoliModel(source);
  assert.equal(huoliModel(model),model);
  const changed={...source,zones:source.zones.slice(1)};
  assert.equal(huoliModel(changed),changed);
});
