import assert from 'node:assert/strict';
import test from 'node:test';
import {campusStops} from '../campus-grounds.js';
import {campusMapStart} from '../campus-map-start.js';
import {catalogue} from '../explore-places.js';
import {restoreMap} from '../map-snapshot.js';
import data from '../data/map.json' with {type:'json'};

test('every outdoor start is searchable in both languages without adding labels over the grounds',()=>{
  const places=catalogue(restoreMap(data),data.pins);
  for(const p of campusStops){
    const start='#campus/'+p.id;
    assert.equal(campusMapStart(p.x,p.z),p);
    const item=places.search(start)[0];
    assert.equal(item.start,start);
    assert.ok(!places.labels.includes(item));
    for(const query of ['Clifford School '+p.en,'祈福英校'+p.zh]){
      assert.ok(places.search(query).includes(item),query);
    }
  }
});

test('choose a dry landing for the pool, an aisle for seats and a court start above the garage',()=>{
  for(const [x,z,id] of [[357,-241,'pool'],[382,-231,'stand'],[387,-210,'poolwing'],
    [360,-193,'theatre'],[357,-199,'theatre'],[347,-339,'sideline'],[380,-368,'southcourts'],
    [304,-476,'field'],[261,-507,'track'],[256,-458,'bleachers'],[353,-510,'jump'],
    [391,-565,'tennis'],[376,-427,'volleyball'],[387,-503,'courts'],[262,-277,'coaches'],
    [262,-217,'west'],[303,-239,'upperyard'],[301,-321,'international']]){
    assert.equal(campusMapStart(x,z)?.id,id,[x,z].join());
  }
  for(const [x,z] of [[413,-340],[235,-212],[240,-503],[397,60],[407,40],[309,80],[305,-591]]){
    assert.equal(campusMapStart(x,z),undefined);
  }
});

test('gatehouses, the upper walk and Gate 5 paving stay connected to their approaches',()=>{
  for(const [x,z,id] of [[252.5,-187,'northgate'],[252.5,-122,'southgate'],
    [307.65,-185,'upper'],[334,-296,'high'],[286,-307,'high'],[295,-304,'high'],[246,-299,'wicket'],
    [253.2,-302.27,'gatefive'],[263.64,-315.93,'gatefive'],[258.48,-301.66,'gatefive'],
    [262.15,-301.8,'gatefive']])
    assert.equal(campusMapStart(x,z)?.id,id,[x,z].join());
});
