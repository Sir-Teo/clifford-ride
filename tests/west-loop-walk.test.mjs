import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {loopWalk} from '../west-loop-walk.js';
import {estateWalkers} from '../estate-life.js';
import {positionOnPath} from '../campus-life.js';
import {breezeLift} from '../breeze-pools.js';

W.setData(data);
W.prepRoads();

test('both street walks stay inside Clifford and join without jumps at the end of each parking row',()=>{
  const r=W.roads[20],estate=W.pts(W.D.estate[0]);
  for(const side of [-1,1]){
    let previous;
    for(let k=0;k<=r.len*10;k++){
      const d=k/10,[x,z,u,v]=W.at(r,d),{offset,turn}=loopWalk(d,side);
      if(previous)assert.ok(Math.abs(offset-previous)<.21,[d,side,offset,previous].join());
      previous=offset;
      if(k%5===0)for(const s of [-1,1]){
        const t=side*offset+s*turn;
        assert.ok(W.inside(estate,x-v*t,z+u*t),[side,d].join());
      }
    }
  }
});

test('the 迎风阁 visitor stays on the level tree landing including both sidesteps',()=>{
  const {path}=estateWalkers(W.D,c=>c).find(o=>o.path.area==='breezeTree');
  assert.ok(path.day&&path.speed>0);
  for(let t=0;t<2*path.half/path.speed;t+=.1){
    const {x,z,h}=positionOnPath(path,t,{});
    for(const d of [-path.dodge,0,path.dodge]){
      const X=x+d*Math.cos(h),Z=z-d*Math.sin(h);
      assert.ok(Math.abs(path.height-W.ground(X,Z)-breezeLift(X,Z,W.ground))<.00001);
    }
  }
});
