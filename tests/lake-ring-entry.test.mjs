import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {ringEntry,ringFurniture,moveRingVerge} from '../lake-ring-entry.js';
import {lakeFloor,lakePaving} from '../lake-walk.js';
W.setData(data);
W.prepRoads();

test('the south fan reaches 714 from the raised kerb without displacing traffic',()=>{
  const items=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  const solids=[];
  ringFurniture({ground:W.ground,box(){},cyl(){},solid:(...args)=>solids.push(args)});
  moveRingVerge(items);
  assert.ok(solids.length>=7);
  const [x,z]=W.roads[714].p.at(-1);
  for(const t of items)assert.ok(!ringEntry(t.x,t.z),[t.x,t.z].join());
  for(let i=0;i<=62;i++){
    const v=z+(865.58-z)*i/62;
    for(const a of [x-.76,x,x+.76]){
      assert.ok(lakePaving(a,v));
      const h=lakeFloor(a,v,W.ground,18.31)-W.ground(a,v);
      assert.ok(h>=.11&&h<=.269);
      for(const [u,b,w,d] of solids)
        assert.ok(Math.abs(a-u)>w/2+.6||Math.abs(v-b)>d/2+.6);
    }
  }
});
