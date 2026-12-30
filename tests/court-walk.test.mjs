import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {courtTurns,courtWalk} from '../court-walk.js';
import {advanceBend} from '../bend-walk.js';
import {entryLane} from '../qingyi-entry.js';
import {luyiWestWalk} from '../luyi-west-walk.js';
import {rowWalk} from '../lane498-walk.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);

function position(i,d,side){
  const r=W.roads[i];
  if(i===479)return entryLane(r,d,1,side,true).slice(0,2);
  const [x,z,u,v]=W.at(r,d);
  const w=side*(i===6?luyiWestWalk(d,side):i===85?rowWalk(i):courtWalk(i)).offset;
  return [x-v*w,z+u*w];
}

for(const i of [447,574])test('road '+i+' wraps only along its own edge',()=>{
  const r=W.roads[i];
  assert.deepEqual(r.p[0],r.p.at(-1));
  for(const dir of [-1,1])for(const side of [-1,1]){
    const o={r,d:dir>0?r.len-.02:.02,dir,side};
    assert.ok(advanceBend(o,.06,W.roads,()=>0));
    assert.ok(Math.abs(o.d-(dir>0?.04:r.len-.04))<1e-6);
    assert.deepEqual([o.r.i,o.side,o.dir],[i,side,dir]);
  }
});

test('all sixteen approaches match the actual walking line and preserve crossing plans',()=>{
  assert.equal(courtTurns.length,16);
  assert.equal(new Set(courtTurns.map(([i,d])=>i+':'+d)).size,16);
  for(const [i,d,j,t,out,edge,side=1] of courtTurns){
    const [x,z]=position(i,d,side),[X,Z]=position(j,t,edge);
    assert.ok(Math.hypot(x-X,z-Z)<.02,[i,j,edge,x-X,z-Z].join());
    assert.ok(W.inside(estate,x,z)&&W.inside(estate,X,Z));
    const dir=out*edge*side;
    const o={r:W.roads[i],side,dir,d:d-dir*.02};
    for(const copy of [{...o,plan:{}},{...o,side:-side}]){
      advanceBend(copy,.05,W.roads,()=>0);
      assert.equal(copy.r.i,i);
    }
    assert.ok(advanceBend(o,.05,W.roads,()=>0));
    assert.deepEqual([o.r.i,o.d,o.side,o.dir],[j,t,edge,out]);
    o.d+=out*.02;o.dir=-out;
    assert.ok(advanceBend(o,.05,W.roads,()=>0));
    assert.deepEqual([o.r.i,o.d,o.side,o.dir],[i,d,side,-dir]);
  }
});
