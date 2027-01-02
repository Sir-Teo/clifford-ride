import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {academyWalk} from '../academy-footway.js';
import {gatePlant} from '../college-gates.js';

W.setData(data);
W.prepRoads();
const r=W.roads[192],estate=W.pts(W.D.estate[0]);

test('both 学院路 walks stay inside Clifford, outside the traffic lanes and join across gate approaches',()=>{
  for(const side of [-1,1]){
    let previous;
    for(let i=0;i<=r.len*10;i++){
      const d=i/10,[x,z,u,v]=W.at(r,d),{offset,turn,mix}=academyWalk(d,side);
      assert.equal(mix,1);
      // Along the kerbside parking people share the edge of the lane, 1.4 m
      // clear of a passing car. Everywhere else they have a side walk.
      const shared=side>0?d>15&&d<721:d>80&&d<192;
      assert.ok(offset-turn-.32>(shared?4.5:r.w/2));
      if(previous)assert.ok(Math.abs(offset-previous)<.06,[d,side,offset,previous].join());
      previous=offset;
      if(i%5===0)for(const s of [-1,1]){
        const t=side*offset+s*turn;
        assert.ok(W.inside(estate,x-v*t,z+u*t),[side,d].join());
      }
    }
  }
});

test('six villa-side lamp posts stand behind the pedestrian line without moving along 学院路',()=>{
  let moved=0;
  for(const [X,Z,k] of data.items){
    if(k!==3)continue;
    const t={x:X/10,z:Z/10,k};
    assert.equal(gatePlant(t),false);
    assert.equal(t.z,Z/10);
    if(t.x===X/10)continue;
    moved++;
    const d=t.z+590.3,[x]=W.at(r,d);
    assert.ok(x-t.x>academyWalk(d,1).offset+.8);
    assert.ok(W.inside(estate,t.x,t.z));
  }
  assert.equal(moved,6);
});
