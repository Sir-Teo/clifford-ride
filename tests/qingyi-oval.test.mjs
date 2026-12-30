import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {advanceBend} from '../bend-walk.js';
import {rowWalk} from '../lane498-walk.js';
import {luyiWestWalk} from '../luyi-west-walk.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);

for(const [through,walk,i,out,sides] of [
  [85,-1,253,1,[-1,1]],[85,-1,253,-1,[-1,1]],
  [253,-1,495,-1,[-1]],[253,-1,496,-1,[-1,1]],[253,-1,497,-1,[-1,1]],
  [6,1,85,-1,[-1,1]],[494,-1,85,1,[1]]
])test('both approaches to '+i+' at '+through+' from end '+out,()=>{
  const arm=W.roads[i],main=W.roads[through];
  for(const side of [-1,1]){
    const o={r:arm,d:out>0?0:arm.len,dir:-out,side};
    assert.equal(advanceBend({...o,plan:{}},.05,W.roads,()=>0),false);
    const turned=advanceBend(o,.05,W.roads,()=>0);
    assert.equal(turned,sides.includes(side));
    if(!turned)continue;
    assert.deepEqual([o.r.i,o.side,o.dir],[through,walk,-out*side*walk]);
    const [x,z,u,v]=W.at(main,o.d);
    const off=walk*(through===6?luyiWestWalk(o.d,walk):rowWalk(through)).offset;
    assert.ok(W.inside(estate,x-v*off,z+u*off));
    o.dir*=-1;
    o.d-=o.dir*.025;
    assert.equal(advanceBend({...o,side:-walk},.05,W.roads,()=>0),false);
    assert.equal(advanceBend({...o,plan:{}},.05,W.roads,()=>0),false);
    assert.ok(advanceBend(o,.05,W.roads,()=>0));
    assert.deepEqual([o.r.i,o.side,o.dir],[i,side,out]);
    const [X,Z,U,V]=W.at(arm,o.d),edge=side*rowWalk(i).offset;
    assert.ok(Math.hypot(x-v*off-X+V*edge,z+u*off-Z-U*edge)<.02);
  }
});
