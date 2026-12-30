import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {advanceBend} from '../bend-walk.js';
import {onFuyiArm,fuyiCorners} from '../fuyi-corners.js';

W.setData(data);
W.prepRoads();

test('both pavements stop at the near kerb and leave the median empty',()=>{
  for(const [,,i,t,out,side] of fuyiCorners){
    assert.ok(onFuyiArm(i,t,side));
    assert.ok(onFuyiArm(i,t+out,side));
    assert.ok(!onFuyiArm(i,t-out*.01,side));
  }
});

test('long approaches choose the first turn ahead on the same pavement',()=>{
  for(const side of [-1,1]){
    for(const [i,start,dir,ring,end] of [
      [6,100,1,649,214],[6,300,-1,224,242],[6,300,1,119,517],
      [461,135,1,649,265],[461,135,-1,649,6]
    ]){
      const o={r:W.roads[i],d:start,side,dir};
      let last=start;
      for(let k=0;k<3500&&o.r.i===i;k++){
        last=o.d;
        if(!advanceBend(o,.07,W.roads,()=>1))o.d+=.07*o.dir;
      }
      assert.equal(o.r.i,ring);
      assert.ok(Math.abs(last-end)<1);
    }
    const away={r:W.roads[6],d:100,side,dir:-1};
    assert.equal(advanceBend(away,.07,W.roads,()=>1),false);
    assert.equal(away.d,100);
  }
});
