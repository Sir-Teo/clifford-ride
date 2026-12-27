import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {roadIndex,rideable} from '../navigation.js';
import {rideStart,districts} from '../ride-starts.js';
import {inJunction} from '../fuhua-junction.js';

W.setData(data);W.prepRoads();
const {nearRoad}=roadIndex(W.roads);

const streets=`maingate metrob ride18 fuyi fuhuaride jinshan hongfutunnel wonderland terminal club mingwang busyard office academy
    xueyuan xueyuannorth hospitalcrossing hospital hujing1 yard xiaofeng lakeside crescent estates culture yuxiu
    station mingdu huoli yuxian breeze yihu tianhu equ aqu bqu cqu hujing shanquan
    yueming haiqing yuzhengride kangyi kornville haojing haojingsouth yihugardens ride9`.split(/\s+/);

test('street bookmarks start on the road without a route, speed or camera override',()=>{
  for(const name of streets){
    const pose=rideStart('#'+name);
    assert.deepEqual(Object.keys(pose),['x','z','h'],name);
    const {x,z,h}=pose;
    assert([x,z,h].every(Number.isFinite));
    const road=nearRoad(x,z,rideable);
    assert.ok(road && road.e<1,name+' is no longer on a street');
  }
  for(const other of ['','#fuhua','#no2','#garden','#unknown','constructor','__proto__'])
    assert.equal(rideStart(other),null);
});

test('all named street starts appear once in the bilingual district picker',()=>{
  const seen=new Set();
  for(const [en,zh,rows] of districts){
    assert.ok(en&&zh&&rows.length);
    for(const [id,a,b] of rows){
      assert.ok(a&&b&&rideStart('#'+id),id);
      assert.ok(!seen.has(id),id);
      seen.add(id);
    }
  }
  assert.deepEqual(seen,new Set([...streets,'lakewalk','parkride','kindergate','playride','hupangap','northbank','southcourt','westbank','lakeplaza','lakepier']));
});

test('the Fuhua start tracks the southbound arrow past both pedestrian refuges',()=>{
  const {x,z,h}=rideStart('#fuhuaride');
  const pos=Z=>x-(Z-z)*Math.tan(h);
  assert.equal(nearRoad(x,z).r.i,245);
  const leg=W.fuhuaJunction.legs.find(l=>l.road===245&&l.dir===1);
  assert.ok(leg.line-z>26&&leg.line-z<27&&Math.cos(h)<0);
  assert.ok(Math.abs(pos(-924)-594.56)<.25);
  for(let Z=z;Z<=-891;Z+=.25)assert.ok(inJunction(pos(Z),Z));
  // Left edge of each .526 m refuge plus the bike's .6 m collision radius.
  for(const Z of [leg.cross,-891.88]){
    const end=Z+4.37/2;
    assert.ok(pos(end)>593&&pos(end)+.6<596.42-.526/2);
  }
});
