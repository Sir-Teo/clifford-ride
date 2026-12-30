import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {kerbShift} from '../funing-walk.js';
import {advanceBend} from '../bend-walk.js';
import {outerWalk,onOuterWalk} from '../outer-walk.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);
for(const [i,start,end,side] of [[327,14,244,1],[327,14,244,-1],[726,5,97.5,1],[726,5,97.5,-1],[191,33,330,1],[191,48,156,-1],[191,163,330,-1],[474,6,849,1],[567,18,619,1],[567,18,619,-1]]){
  const r=W.roads[i];
  test((r.n||i)+' '+start+' '+side+' has a continuous outer walk with room for pairs inside Clifford',()=>{
    let last;
    for(let k=0;k<=(end-start)*20;k++){
      const d=start+k/20;
      assert.ok(onOuterWalk(i,d,side));
      const {offset,turn}=outerWalk(i,d,side);
      const [a,b,u,v]=W.at(r,d),f=side*offset,t=kerbShift(r,d,f);
      const x=a+u*t-v*f,z=b+v*t+u*f;
      assert.ok(offset>=(i===474?2.5:i===327&&d>105&&d<124?4.32:r.w/2+.4));
      if(last)assert.ok(Math.hypot(x-last[0],z-last[1])<.08,d.toString());
      last=[x,z];
      for(const s of [-1,1])assert.ok(W.inside(estate,x+s*(.42*u-v*turn),z+s*(.42*v+u*turn)));
    }
  });
  test((r.n||i)+' '+start+' '+side+' turns back at the limits and respects a reserved crossing',()=>{
    for(const [d,dir] of [[start,-1],[end,1]]){
      const o={d,dir,r,side};
      assert.equal(onOuterWalk(i,d+dir*.01,side),false);
      assert.ok(advanceBend(o,.06,W.roads,()=>0));
      assert.deepEqual([o.d,o.dir,o.side],[d,-dir,side]);
      assert.equal(advanceBend({...o,plan:{}},.06,W.roads,()=>0),false);
      assert.ok(advanceBend(o,.06,W.roads,()=>0));
      assert.equal(o.d,d-dir*.06);
    }
  });
}

test('the fountain pavement closes at both ends of the last parking bay',async()=>{
  const {fountainLane}=await import('../outer-walk.js');
  const r=W.roads[455];
  for(const dir of [-1,1]){
    const o={r,dir,side:1,d:dir===1?r.len-.02:.02};
    const [x,z,u,v]=fountainLane(W.at(r,o.d),dir);
    assert.ok(advanceBend(o,.04,W.roads,()=>1));
    const [X,Z]=fountainLane(W.at(r,o.d),dir);
    assert.ok(Math.hypot(X-x,Z-z)<.055&&(X-x)*u+(Z-z)*v>.04);
    assert.ok(Math.abs(Math.hypot(X+706,Z-148.3)-17.85)<1e-6);
    assert.ok(W.inside(estate,X,Z));
  }
});
