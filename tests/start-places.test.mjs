import test from 'node:test';
import assert from 'node:assert/strict';
import {favourites,allPlaces,findPlaces,readStart,writeStart,readResident,writeResident} from '../start-places.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {districts} from '../ride-starts.js';
import {campusStops} from '../campus-grounds.js';
import {streetStops} from '../campus-street.js';
import {schoolDirectory} from '../school-directory.js';
import {showcaseStops,facilityStops} from '../international-plan.js';
import {portrait} from '../portraits.js';
import {residents} from '../residents.js';

const shelf=(data={})=>({data,getItem:k=>data[k]??null,setItem(k,v){data[k]=v}});

W.setData(data);W.prepRoads();
const all=allPlaces(W.roads);

test('every named start, campus stop, room and street is listed once, in both languages, with a position',()=>{
  const hashes=all.flatMap(p=>p.hash||[]),ids=[...districts.flatMap(d=>d[2].map(r=>'#'+r[0])),...campusStops.map(s=>'#campus/'+s.id),
    ...streetStops.map(s=>'#xueyuan/'+s.id),...schoolDirectory.map(r=>'#school/'+r[0]),...[...showcaseStops,...facilityStops].map(s=>'#showcase/'+s.id)];
  assert.equal(new Set(hashes).size,hashes.length);
  assert.deepEqual(hashes.sort(),ids.sort());
  for(const p of all)assert.ok(p.en&&p.zh&&Number.isFinite(p.x)&&Number.isFinite(p.z),p.hash||p.en);
  const streets=all.filter(p=>!p.hash);
  assert.ok(streets.length>100);assert.equal(new Set(streets.map(p=>p.en)).size,streets.length);
});
test('the six favourites are real starts and the first is the school',()=>{
  assert.equal(favourites.length,6);assert.equal(favourites[0].hash,'#schoolcourt');
  for(const p of favourites)assert.ok(all.some(q=>q.hash===p.hash&&q.x===p.x),p.hash);
});
test('search reads both languages, ignores accents and puts the nearest first',()=>{
  const from={x:290,z:-152},hits=q=>findPlaces(all,q,from);
  assert.ok(hits('luyi').some(p=>p.hash==='#ride18'));
  assert.ok(hits('祈福湖').some(p=>p.hash==='#lakepier'));
  assert.ok(hits('XUEYUAN').some(p=>p.hash==='#xueyuan'));
  assert.equal(hits('library')[0].hash,'#school/stacks');
  assert.ok(hits('绿怡九街').length);
  assert.deepEqual(hits('zzz'),[]);
  assert.equal(hits('学院路')[0].hash,'#xueyuan');
  assert.equal(hits('lake jetty')[0].hash,'#lakepier');
  const every=hits('');assert.equal(every.length,all.length);
  assert.ok(every.slice(0,6).every(p=>favourites.some(f=>f.hash===p.hash)));
  const near=every.slice(6).filter(p=>p.hash).map(p=>Math.hypot(p.x-from.x,p.z-from.z));
  assert.ok(near.every((d,i)=>!i||d>=near[i-1]));
});
test('the last choice comes back, and a damaged one is ignored',()=>{
  const s=shelf(),box=[-1500,1500,-1000,1000];
  assert.equal(readStart(s,box),null);
  writeStart(s,{x:290.123456,z:-152,h:0,place:'#schoolcourt',resident:'mum'});
  assert.deepEqual(readStart(s,box),{x:290.12,z:-152,h:0,place:'#schoolcourt',resident:'mum'});
  for(const bad of ['{','null','{"x":1}','{"x":9999,"z":0}','{"x":"1","z":0}'])
    assert.equal(readStart(shelf({'qf-start':bad}),box),null,bad);
  assert.equal(readStart(shelf({'qf-start':'{"x":1,"z":2,"place":"#<img>"}'}),box).place,undefined);
  writeResident(s,'kid');assert.equal(readResident(s),'kid');
  // Private windows can refuse storage altogether.
  const shut={getItem(){throw Error()},setItem(){throw Error()}};
  assert.equal(readStart(shut,box),null);writeStart(shut,{x:0,z:0});writeResident(shut,'a');
  assert.equal(readStart(null,box),null);assert.equal(readResident(null),null);
});
test('every resident has a portrait, known or not',()=>{
  for(const r of [...residents,{id:'someone',en:'A',zh:'甲'}]){
    const s=portrait(r);
    assert.match(s,/^<svg/);assert.doesNotMatch(s,/undefined|NaN/);
  }
  assert.equal(new Set(residents.map(portrait)).size,residents.length,'no two alike');
});
