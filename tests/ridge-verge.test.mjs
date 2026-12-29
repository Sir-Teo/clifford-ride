import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {ridgeClear,ridgeLift} from '../ridge-court.js';
import {ridgeVerge} from '../ridge-verge.js';
import {roundCourt,ridgeWings,ridgePools} from '../ridge-court-plan.js';

W.setData(data);
W.prepRoads();
const local=W.D.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}))
  .filter(t=>t.x>635&&t.x<803&&t.z>191&&t.z<325);
const move=t=>t.k<3&&ridgeClear(t.x,t.z);
test('north of 688 the same trees survive both item orders and areas beyond the site are unchanged',()=>{
  const items=structuredClone(local),refs=items.slice(),reverse=structuredClone(local).reverse();
  ridgeVerge(items,ridgeClear);
  ridgeVerge(reverse,ridgeClear);
  assert.deepEqual(items,reverse.reverse());
  assert.equal(items.length,local.length);
  for(const [i,t] of items.entries()){
    assert.equal(t,refs[i]);
    if(!move(local[i]))assert.deepEqual(t,local[i]);
    else assert.ok(t.k===local[i].k&&t.s<=local[i].s&&t.s>0);
  }
});

test('the single round planter palm leaves the porticoes, walks and water clear',()=>{
  const items=structuredClone(local),planted=items.filter(move);
  assert.deepEqual([0,1,2].map(k=>planted.filter(t=>t.k===k).length),[55,13,41]);
  ridgeVerge(items,ridgeClear);
  assert.equal(planted.filter(move).length,1);
  const palm=planted.find(move);
  assert.deepEqual([palm.x,palm.z,palm.k],[...roundCourt,1]);
  for(const t of planted){
    const {x,z}=t;
    if(t!==palm)assert.equal(ridgeLift(x,z),0);
    assert.ok(W.roadGap(x,z)>3.5);
    for(const p of [...ridgeWings,...ridgePools])assert.ok(!W.inside(p,x,z));
    for(const tree of items)if(tree!==t&&tree.k<2)
      assert.ok(Math.hypot(x-tree.x,z-tree.z)>(t.k===2?1.1:3),[x,z].join());
  }
  assert.ok(planted.some(t=>t.k===0&&t.x>687&&t.x<697&&t.z>266&&t.z<283));
});
