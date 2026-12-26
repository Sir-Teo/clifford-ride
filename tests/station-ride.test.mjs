import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {mapFootprints} from '../ride-charts.js';
import {stationTrip,stationSpeed,stationView} from '../station-ride.js';
import {atServiceHall} from '../service-hall.js';

W.setData(data);W.prepRoads();
test('The inferred station enters the map just once, before and after scene assembly',()=>{
  const fire=W.pts(W.D.fireStation[4]),hall=W.pts(W.D.serviceHall[4]);
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const runtime={...W,tops:[{p:fire},{p:hall}]};
  for(const plans of [mapFootprints(W),mapFootprints(runtime)]){
    for(const p of [fire,hall])assert.equal(plans.filter(q=>same(p,q)).length,1);
  }
});
test('Eastbound approach uses the two-way road and ends looking south at the steps',()=>{
  const trip=stationTrip(W.roads);
  assert.equal(trip.length,83);
  assert.equal(stationSpeed,1.98);
  assert.equal(trip.segments.length,1);
  const {r,heading}=trip.segments[0],[x,z]=trip.point(83);
  assert.equal(r.i,647);
  assert.ok(!r.one&&Math.abs(x+379.9)<.1);
  const {pan}=stationView(83,0);
  assert.ok(Math.abs(heading-pan-Math.atan2(-379.75-x,z-874.85))<.02);
  assert.equal(stationTrip(W.roads.with(647,{...r,one:1})),null);
  for(const [X,Z,k] of W.D.items)if(k<3&&Math.abs(X/10-x)<4&&Z/10>854&&Z/10<869)
    assert.ok(atServiceHall({x:X/10,z:Z/10,k}));
});
