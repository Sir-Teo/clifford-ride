import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {luyiWestWalk} from '../luyi-west-walk.js';

W.setData(data);
W.prepRoads();

test('绿怡南路 pairs clear the running lanes and stay in Clifford on both verges',()=>{
  const r=W.roads[6],estate=W.pts(W.D.estate[0]);
  for(const side of [-1,1]){
    let last;
    for(let i=0;i<=Math.floor(r.len*10);i++){
      const d=i/10,[x,z,u,v]=W.at(r,d),{offset,turn,mix}=luyiWestWalk(d,side);
      assert.equal(mix,1);
      if(i)assert.ok(Math.abs(offset-last)<.03,'abrupt transition at '+d);
      last=offset;
      for(const s of [-1,1]){
        const t=offset*side+turn*s;
        assert.ok(t*side>4.6);
        assert.ok(W.inside(estate,x-v*t+u*.42*s,z+u*t+v*.42*s));
        if(d<185)assert.ok(t*side>5.75);
        if(side<0&&d>=195&&d<214)assert.ok(-t<5.2);
        if(d>=(side<0?268:352)&&d<503)assert.ok(t*side<4.8);
        if(d>=515)assert.ok(t*side>5);
      }
    }
  }
});
