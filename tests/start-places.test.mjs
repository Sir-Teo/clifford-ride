import test from 'node:test';
import assert from 'node:assert/strict';
import {placeGroups,findPlaces,readStart,writeStart,readResident,writeResident} from '../start-places.js';
import {districts} from '../ride-starts.js';
import {portrait} from '../portraits.js';
import {residents} from '../residents.js';

const groups=placeGroups(),all=groups.flatMap(g=>g.places);
const shelf=(data={})=>({data,getItem:k=>data[k]??null,setItem(k,v){data[k]=v}});

test('every named start is listed once, in both languages, with a position',()=>{
  const ids=districts.flatMap(d=>d[2].map(r=>'#'+r[0])).sort();
  assert.deepEqual(all.map(p=>p.hash).sort(),ids);
  for(const p of all)assert.ok(p.en&&p.zh&&Number.isFinite(p.x)&&Number.isFinite(p.z),p.hash);
  for(const g of groups)assert.ok(g.en&&g.zh&&g.places.length>1);
});
test('search reads both languages, ignores accents and finds whole neighbourhoods',()=>{
  const hits=q=>findPlaces(groups,q).flatMap(g=>g.places.map(p=>p.hash));
  assert.ok(hits('luyi').includes('#parkride'));
  assert.ok(hits('祈福湖').includes('#lakepier'));
  assert.ok(hits('XUEYUAN').includes('#xueyuan'));
  assert.deepEqual(hits('zzz'),[]);
  assert.equal(findPlaces(groups,'  '),groups);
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
