import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {banshanPeople} from '../banshan-people.js';
import {approachDecks,approachY} from '../banshan-forecourt.js';
import {banshanLift} from '../banshan-garden.js';

test('The daytime pair face each other on the slope clear of the stairs and blue panels',()=>{
  W.setData(data);
  W.prepRoads();
  const pair=[];
  banshanPeople({},()=>assert.fail('Missing forecourt'));
  banshanPeople(W.D,(area,path,top,s,chat)=>{
    assert.equal(area,'banshan');
    assert.ok(chat&&path.day&&path.speed===0);
    const {x,z}=path;
    assert.ok(W.inside(approachDecks[0],x,z)&&W.roadGap(x,z)>0);
    assert.ok(x>1214.6&&x<1219.5&&z<229.32&&z>228);
    assert.ok(Math.abs(W.ground(x,z)+banshanLift(x,z,W.ground)-approachY(x,z,W.ground))<.001);
    pair.push(path);
  });
  assert.equal(pair.length,2);
  pair.forEach(({x,z,h},i)=>{
    const peer=pair[1-i];
    assert.ok(Math.hypot(peer.x-x-Math.sin(h),peer.z-z-Math.cos(h))<.01);
  });
});
