import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {hongfuWalk} from '../hongfu-walk.js';

W.setData(data);
W.prepRoads();

test('鸿福路 walkers follow the north pavement inside Clifford and behind the shop rail',()=>{
  const r=W.roads[568],estate=W.pts(W.D.estate[0]);
  let last;
  for(let i=0;i<=Math.floor(r.len*10);i++){
    const d=i/10,[x,z,u,v]=W.at(r,d),{offset,turn,mix}=hongfuWalk(d);
    assert.equal(mix,1);
    if(i)assert.ok(Math.abs(offset-last)<.07,'abrupt transition at '+d);
    last=offset;
    for(const s of [-1,1]){
      const t=offset+turn*s;
      assert.ok(t>4&&W.inside(estate,x-v*t,z+u*t));
      if(x>335&&x<457)assert.ok(t>6.8&&t<8);
    }
  }
});
