import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {roadIndex,rideable} from '../navigation.js';
import {rideStart} from '../ride-starts.js';

test('street bookmarks start on the road without a route, speed or camera override',()=>{
  W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
  W.prepRoads();
  const {nearRoad}=roadIndex(W.roads);
  const streets=`maingate metrob ride18 fuyi wonderland terminal club mingwang busyard office academy
    xueyuan xueyuannorth hospitalcrossing hospital hujing1 yard xiaofeng lakeside crescent estates culture yuxiu
    station mingdu huoli yuxian breeze yihu tianhu equ aqu bqu cqu hujing shanquan
    yueming haiqing yuzhengride kangyi kornville haojing ride9`.split(/\s+/);
  for(const name of streets){
    const pose=rideStart('#'+name);
    assert.deepEqual(Object.keys(pose),['x','z','h'],name);
    const {x,z,h}=pose;
    assert([x,z,h].every(Number.isFinite));
    const road=nearRoad(x,z,rideable);
    assert.ok(road && road.e<1,name+' is no longer on a street');
  }
  for(const other of ['','#no2','#garden','#unknown','constructor','__proto__'])
    assert.equal(rideStart(other),null);
});
