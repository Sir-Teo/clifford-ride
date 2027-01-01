import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import baked from '../data/map.json' with {type:'json'};
import {snapshot} from '../tools/pages/map.mjs';
import {restoreMap} from '../map-snapshot.js';
import {mapPlaces,roadIndex} from '../navigation.js';
import {routePlanner,elevation} from '../routing.js';
import {mapFootprints} from '../ride-charts.js';

test('the map fixture keeps every route, elevation sample and building outline',()=>{
  W.setData(data);
  W.prepRoads();
  const pins=mapPlaces(W.D,W.roads);
  const reference=routePlanner(W.roads,pins,roadIndex(W.roads));
  const itineraries=[];
  for(let i=0;i<pins.length;i++)for(let j=0;j<pins.length;j++){
    if(i===j)continue;
    const trip=reference(i,j);
    itineraries.push({i,j,length:trip.length,samples:elevation(trip).samples});
  }
  const source=snapshot(),json=JSON.stringify(source);
  const decoded=JSON.parse(json);
  assert.deepEqual(decoded.D.views,baked.D.views);
  assert.deepEqual(decoded.walks,baked.walks);
  assert.deepEqual(decoded.D.sitePlans,baked.D.sitePlans);
  for(const [,ring] of decoded.D.sitePlans){
    assert.ok(ring.length>=3&&ring.flat().every(Number.isFinite));
  }
  const map=restoreMap(decoded);
  assert.equal(map.D.items,undefined);
  assert.deepEqual(decoded.pins,pins);
  assert.deepEqual(map.roads,W.roads);
  assert.deepEqual(map.footprints,mapFootprints(W));
  const plan=routePlanner(map.roads,decoded.pins,roadIndex(map.roads));
  for(const {i,j,length,samples} of itineraries){
    const trip=plan(i,j);
    assert.equal(trip.length,length);
    assert.deepEqual(elevation(trip).samples,samples);
  }
});

test('the two Fuyin Road shops share a searchable roof and the correct street approach',async()=>{
  const {catalogue}=await import('../explore-places.js');
  const {fuyinRing}=await import('../fuyin-mart-plan.js');
  const map=restoreMap(structuredClone(baked));
  const places=catalogue(map,baked.pins);
  const [shop]=places.search('Fuyin Road · Convenience store');
  assert.equal(shop.zh,'福荫路 · 便利店');
  assert.equal(places.search(shop.zh)[0],shop);
  assert.equal(shop.entrance.n,'福荫路');
  assert.equal(shop.floors,1);
  assert.equal(map.D.floorsByRoof[shop.id],1);
  assert.deepEqual(map.footprints[shop.id],fuyinRing);
  assert.deepEqual([shop.x,shop.z],[399.5,59.65]);
});

test('the Fuyin forecourt covers the old tree row and keeps the mat between the scooter bays',()=>{
  const symbol=type=>baked.D.sitePlans.find(([kind,p])=>kind===type&&p[0][0]>390&&p[0][1]>40&&p[0][1]<80)[1];
  const mat=symbol('mat'),court=symbol('court'),lines=symbol('boundary');
  assert.deepEqual(court.slice(0,3),[[394.9,41.76],[411.25,41.76],[411.25,78.19]]);
  assert.equal(mat[0][0],404.1);
  assert.ok(mat[1][0]<405.9&&mat[0][1]<54.38&&mat[2][1]>54.38);
  assert.equal(lines.length,39);
  for(let j=0;j<=12;j++){
    const z=Number((43.26+2.89*j).toFixed(2));
    assert.deepEqual(lines.slice(3*j,3*j+3),[[411.2,z],[405.9,z],[411.2,z]]);
  }
});
