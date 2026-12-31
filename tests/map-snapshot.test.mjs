import test from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {packMap} from '../tools/pages/map-pack.mjs';
import {unpackMap} from '../tools/pages/map-unpack.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import baked from '../data/map.json' with {type:'json'};
import {snapshot} from '../tools/pages/map.mjs';
import {restoreMap} from '../map-snapshot.js';
import {mapPlaces,roadIndex} from '../navigation.js';
import {routePlanner,elevation} from '../routing.js';
import {mapFootprints} from '../ride-charts.js';

test('Pages map keeps every route, elevation sample and building outline',()=>{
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
  const packed=packMap(source);
  assert.ok(gzipSync(packed).length<gzipSync(json).length*.85);
  assert.ok(JSON.stringify(source)===json);
  const decoded=unpackMap(JSON.parse(packed));
  assert.deepEqual(decoded,JSON.parse(json));
  assert.equal(unpackMap(decoded),decoded);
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
