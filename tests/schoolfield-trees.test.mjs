import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenCanopy} from '../garden-lane.js';
import {streetTree,companionTree} from '../street-trees.js';
import {rng} from '../world.js';
import data from '../data/world.json' with {type:'json'};

test('the field verge keeps mapped trunks and leaves C区 roofs clear',()=>{
  const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}))
    .filter(t=>t.x>390&&t.x<441&&t.z> -610&&t.z< -305);
  const before=structuredClone(items);
  gardenCanopy(items);
  const row=items.filter(t=>t.crown!==undefined);
  assert.equal(row.length,28);
  for(const [i,t] of items.entries()){
    if(t.crown===undefined){assert.deepEqual(t,before[i]);continue}
    assert.equal(t.k,0);
    assert.equal(t.x,before[i].x);
    assert.equal(t.z,before[i].z);
  }
  const branches=row.map(t=>{
    const seed=[[17,38],[29,58]][t.crown][companionTree(t)];
    const {tips}=streetTree(seed,t.crown,rng);
    const radius=Math.max(...tips.map(q=>Math.hypot(q.x,q.z)))*t.s;
    const top=Math.max(...tips.map(q=>q.y))*t.s*t.growth;
    // Leave room for the leaf cards beyond the branch tips. The nearest
    // C区 roof begins at 421.5 m. Keep the gap at the third street.
    assert.ok(t.x+radius+2*t.s<421.5);
    return {z:t.z,radius,top};
  });
  assert.ok(branches.every(t=>t.top>9&&t.top<17));
  const mean=branches.reduce((sum,t)=>sum+t.top,0)/branches.length;
  assert.ok(mean>11&&mean<14);
  const ordered=branches.sort((a,b)=>a.z-b.z);
  for(let i=1;i<ordered.length;i++){
    const a=ordered[i-1],b=ordered[i];
    if(b.z-a.z>10)assert.ok(a.z< -492.6&&b.z> -492.6);
    else assert.ok(a.radius+b.radius>b.z-a.z);
  }
});
