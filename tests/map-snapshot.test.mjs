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

test('packed samples retain signed jumps, old snapshots and full-precision coordinates across the history boundary',()=>{
  const old={delta:1,D:{trees:[14,-7,-46,2]},terrain:{nx:2,h:[1,1,1,-3]},footprints:[[[1.2,2],[35,-124]]]};
  assert.deepEqual(unpackMap(old),{D:{trees:[14,-7,-32,-5]},terrain:{nx:2,h:[1,2,4,2]},footprints:[[[1.2,2],[1.55,.76]]]});
  const point=[-21.273454321,48.135411229];
  const ring=Array.from({length:512},(_,i)=>i?[i-250,7]:point);
  const source={D:{trees:[-2300,2000,2350,-1999,2350,-1999]},terrain:{nx:2,h:[1000,-1010,-132,706]},
    footprints:[ring,[point,[21.75,0],point]]};
  const packed=JSON.parse(packMap(source));
  assert.deepEqual(packed.footprints[1].slice(0,2),[1001024,1001024]);
  assert.deepEqual(unpackMap(packed),source);
  const damaged=JSON.parse(packMap(source));
  damaged.footprints[0][0]=1000001;
  assert.throws(()=>unpackMap(damaged),/reference/);
  assert.throws(()=>unpackMap({delta:2,D:{trees:'?' }}),/Incomplete/);
});

test('translated outlines preserve rounding on both axes and references to restored corners',()=>{
  const a=[11.234567890123,12.345678901234];
  const b=[a[0]+10+2**-46,a[1]-4-2**-47];
  const map={D:{trees:[]},terrain:{nx:1,h:[]},footprints:[
    [[10,10],a,[13,11]],[[20,6],b,[23,7]],[[35,8],b,[38,9]]
  ]};
  const packed=JSON.parse(packMap(map));
  assert.deepEqual(packed.footprints[1].slice(2,4),[2000004,1999998]);
  assert.deepEqual(packed.footprints[2].slice(2,4),[1000006,1000006]);
  const broken=structuredClone(packed);
  broken.footprints[0][2]=2000000;
  assert.throws(()=>unpackMap(broken),/translation/);
  assert.deepEqual(unpackMap(packed),map);
  const legacy={delta:2,D:{trees:''},terrain:{nx:1,h:''},footprints:[[10,10,123,-234]]};
  assert.deepEqual(unpackMap(legacy).footprints,[[[10,10],[11.23,7.66]]]);
});

test('metric lines keep exact bends, unrounded survey points and floating grade corrections',()=>{
  const source={D:{trees:[],sitePlans:[['pad',[[.1,0],[15.77,.98],[-2,1]]]],
    water:[[1,[20,-14,-3,4,7,8],[[1,2,3,4,5,6]]]],areas:[[2,[-20,-10,22,100]]]},
    roads:[{p:[[-4.2,1],[8.5,-3]]},{p:[[1.011,4],[5,6]]},{p:[[Math.PI,2],[3,4]]}],
    walks:[{p:[[0,-3.25],[-1,0]]}],footprints:[],
    terrain:{nx:2,h:[0,1,2,3],grades:[0,Math.fround(9.11),3,Math.fround(-.007)]}};
  const packed=JSON.parse(packMap(source));
  assert.equal(packed.delta,4);
  assert.equal(typeof packed.terrain.grades,'string');
  assert.equal(packed.roads[0].p[0],'1');
  assert.equal(packed.roads[1].p[0],'3');
  assert.deepEqual(packed.roads[2],source.roads[2]);
  const broken=structuredClone(packed);
  broken.walks[0].p='2#';
  assert.throws(()=>unpackMap(broken),/Incomplete map pair/);
  assert.deepEqual(unpackMap(packed),source);
  source.terrain.grades[1]=Math.PI;
  assert.deepEqual(unpackMap(JSON.parse(packMap(source))),source);
  const previous={delta:3,D:{trees:''},roads:source.roads,terrain:{nx:1,h:'',grades:[1,.5]},footprints:[]};
  assert.deepEqual(unpackMap(previous).roads,source.roads);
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
