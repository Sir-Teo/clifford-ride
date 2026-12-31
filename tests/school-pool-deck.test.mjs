import test from 'node:test';
import assert from 'node:assert/strict';
import {trimDeck} from '../school-pool.js';
import {patchGeometry} from '../landmarks-core.js';
import {X,Z,w,d} from '../school-pool-stand.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';

test('the pool deck keeps every edge triangle, terrain height and tile coordinate outside the clear cutout',()=>{
  W.setData(data);W.prepRoads();
  const g=patchGeometry(341.5,-268.5,389,-200.5,.079);
  const {position:p,normal,uv}=g.attributes;
  const vertex=i=>[p.getX(i),p.getY(i),p.getZ(i),normal.getY(i),uv.getX(i),uv.getY(i)];
  const expected=[];
  for(let i=0;i<g.index.count;i+=3){
    const triangle=Array.from(g.index.array.subarray(i,i+3),vertex);
    if(triangle.some(([x,,z])=>x<=X||x>=X+w||z<=Z||z>=Z+d))expected.push(...triangle);
  }
  trimDeck(g);
  assert.equal(g.index.count,512*3);
  for(const a of Object.values(g.attributes))assert.equal(a.count,318);
  assert.equal(new Set(g.index.array).size,p.count);
  assert.deepEqual(Array.from(g.index.array,vertex),expected);
});
