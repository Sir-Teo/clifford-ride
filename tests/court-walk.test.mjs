import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {courtTurns,courtWalk} from '../court-walk.js';
import {advanceBend} from '../bend-walk.js';
import {entryLane} from '../qingyi-entry.js';
import {luyiWestWalk} from '../luyi-west-walk.js';
import {northAvenueWalk} from '../north-avenue-walk.js';
import {westApproachWalk} from '../west-approach-walk.js';
import {eastArmLane} from '../qingyi-east.js';
import {eastWalk} from '../luyi-east-parking.js';
import {rowWalk} from '../lane498-walk.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);

function position(i,d,side){
  const r=W.roads[i];
  if(i===78)return eastArmLane(r,d,1,side,true).slice(0,2);
  if(i===479)return entryLane(r,d,1,side,true).slice(0,2);
  const [x,z,u,v]=W.at(r,d);
  const w=side*(i===6?luyiWestWalk(d,side):i===85?rowWalk(i):
    i===67?westApproachWalk(i,d,side):i===7||i===8?northAvenueWalk(i,d):
    i===580?eastWalk(r,z,side):courtWalk(i,d,side)).offset;
  return [x-v*w,z+u*w];
}

for(const i of [68,90,447,574])test('road '+i+' wraps only along its own edge',()=>{
  const r=W.roads[i];
  assert.deepEqual(r.p[0],r.p.at(-1));
  for(const dir of [-1,1])for(const side of [-1,1]){
    const o={r,d:dir>0?r.len-.02:.02,dir,side};
    assert.ok(advanceBend(o,.06,W.roads,()=>0));
    assert.ok(Math.abs(o.d-(dir>0?.04:r.len-.04))<1e-6);
    assert.deepEqual([o.r.i,o.side,o.dir],[i,side,dir]);
  }
});

test('all fifty-seven approaches match the actual walking line and preserve crossing plans',()=>{
  assert.equal(courtTurns.length,57);
  assert.equal(new Set(courtTurns.map(([i,d])=>i+':'+d)).size,57);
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

test('a walker beyond the Sixth Street gate cannot snap back from the median',()=>{
  const o={r:W.roads[78],d:134,dir:1,side:1};
  assert.equal(advanceBend(o,.05,W.roads,()=>0),false);
  assert.equal(o.r.i,78);
  assert.equal(o.d,134);
});

test('十七街 turns back short of the western end and rejoins 绿怡东路',()=>{
  const o={r:W.roads[599],d:5.02,dir:-1,side:-1};
  assert.ok(advanceBend(o,.05,W.roads,()=>0));
  assert.deepEqual([o.r.i,o.d,o.dir,o.side],[599,5.02,1,-1]);
  o.d=180.23;
  assert.ok(advanceBend(o,.05,W.roads,()=>0));
  assert.deepEqual([o.r.i,o.d,o.side],[580,647.47,-1]);
});
