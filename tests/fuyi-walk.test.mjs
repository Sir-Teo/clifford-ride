import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {kerbShift} from '../funing-walk.js';
import {advanceBend} from '../bend-walk.js';
import {fuyiWalk,onFuyiWalk} from '../fuyi-walk.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);
for(const [i,start,end] of [[649,94,1706],[224,6,1640]]){
  const r=W.roads[i];
  test('福怡路 '+i+' has a continuous outer walk with room for pairs inside Clifford',()=>{
    assert.equal(r.one,1);
    let last;
    for(let k=0;k<=(end-start)*20;k++){
      const d=start+k/20;
      assert.ok(onFuyiWalk(i,d));
      const {offset,turn}=fuyiWalk(i,d);
      const [a,b,u,v]=W.at(r,d),t=kerbShift(r,d,offset);
      const x=a+u*t-v*offset,z=b+v*t+u*offset;
      assert.ok(offset>=r.w/2+.4);
      if(last)assert.ok(Math.hypot(x-last[0],z-last[1])<.08,d.toString());
      last=[x,z];
      for(const s of [-1,1])assert.ok(W.inside(estate,x+s*(.42*u-v*turn),z+s*(.42*v+u*turn)));
    }
  });
  test('福怡路 '+i+' reverses at the estate edge, turns at the fire station and respects a reserved crossing',()=>{
    for(const [d,dir] of [[start,-1],[end,1]]){
      const o={d,dir,r,side:1};
      assert.equal(onFuyiWalk(i,d+dir*.01),false);
      const reserved={...o,plan:{}};
      assert.equal(advanceBend(reserved,.06,W.roads,()=>0),false);
      assert.deepEqual([reserved.r.i,reserved.d,reserved.dir],[i,d,dir]);
      assert.ok(advanceBend(o,.06,W.roads,()=>0));
      if(i===649?dir>0:dir<0){
        assert.equal(o.r.i,648);
        for(let n=0;n<300&&o.r.i===648;n++)assert.ok(advanceBend(o,.06,W.roads,()=>0));
        assert.deepEqual([o.r.i,o.dir,o.side],i===649?[20,1,1]:[647,-1,1]);
        assert.ok(Math.abs(o.d-(i===649?6:581))<.061);
        continue;
      }
      assert.deepEqual([o.d,o.dir,o.side],[d,-dir,1]);
      assert.ok(advanceBend(o,.06,W.roads,()=>0));
      assert.equal(o.d,d-dir*.06);
    }
  });
}
