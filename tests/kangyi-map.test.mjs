import test from 'node:test';
import assert from 'node:assert/strict';
import snapshot from '../data/map.json' with {type:'json'};
import data from '../data/world.json' with {type:'json'};
import sources from '../docs/footprint-sources.json' with {type:'json'};
import * as W from '../world.js';
import {restoreMap} from '../map-snapshot.js';
import {catalogue,districtNames} from '../explore-places.js';
import {ridePoint} from '../explore-position.js';
import {endApproach} from '../diewu-ends.js';
import {louvredEnd} from '../diewu-site.js';
import {canReverse} from '../road-direction.js';
import {roadIndex} from '../navigation.js';
import {kangyiAddresses,rows} from '../tools/pages/kangyi.mjs';

W.setData(data);
W.prepRoads();
const map=restoreMap(structuredClone(snapshot)),places=catalogue(map,snapshot.pins);
const homes=places.all.filter(t=>t.type==='building'&&t.approach);
const here=districtNames(map.D.zones);
const {nearRoad}=roadIndex(map.roads);
const start=t=>ridePoint(map.mapRoads,...t.approach,t.entrance,t.turnAround);

test('160 unnamed source rings match distinct OSM ways and all stay in the estate',()=>{
  const ledger=new Map(sources.osm.map(([i,type,id])=>[i,[type,id]]));
  const addresses=kangyiAddresses(W),all=new Set();
  const regions=[data.estate[0],data.zones[7][3]].map(W.pts);
  assert.equal(addresses.size,160);
  for(const [road,records] of rows)for(const [index,num] of records){
    assert.deepEqual(ledger.get(index),['way',1427834467+index]);
    const b=W.D.buildings[index],address=addresses.get(b);
    assert.equal(b[3],'');
    assert.ok(address.name.startsWith(road+num+'栋'));
    const home=homes.find(t=>t.zh===address.name);
    assert.equal(here(home.x,home.z),'康怡居');
    assert.deepEqual(map.footprints[home.id],W.pts(b[4]));
    assert.equal(home.floors,louvredEnd(b)?4:6);
    for(const region of regions)for(const [x,z] of [...map.footprints[home.id],home.approach])
      assert.ok(W.inside(region,x,z));
    all.add(home.id);
  }
  assert.equal(all.size,160);
  assert.equal(homes.length,160);
  assert.equal(kangyiAddresses({...W,D:{...W.D,estate:[]}}).size,0);
  const shifted={...W.D,buildings:W.D.buildings.with(950,W.D.buildings[951])};
  assert.equal(kangyiAddresses({...W,D:shifted}).size,159);
});

test('street tags, searches and paths distinguish both rows of all four 蝶舞 streets',()=>{
  assert.deepEqual(['七','八','九','十'].map(n=>homes.filter(t=>t.zh.startsWith('蝶舞'+n+'街')).length),[18,20,20,18]);
  assert.equal(homes.filter(t=>!t.entrance.n).length,54);
  for(const t of homes){
    const code=t.en.replace(/(\d+)(?:st|nd|rd|th) Street/,'$1').replace(' · Block ','-').replace(' · ',' ');
    for(const q of [t.zh,t.en,code])assert.equal(places.search(q)[0],t,q);
    if(!t.sharedNumber)assert.equal(places.search(t.zh.replace('栋','号'))[0],t);
  }
  assert.equal(places.search('康怡居三街12号')[0].entrance.i,489);
  assert.equal(places.search('Kangyi 2-26')[0].entrance.i,492);
  assert.equal(places.search('Diewu 7-1')[0].zh,'蝶舞七街1栋');
  for(const [name,index] of [['Diewu 7-2',486],['Diewu 8-12',484],['蝶舞轩九街20号',482],['蝶舞十街2栋',481]])
    assert.equal(places.search(name)[0].entrance.i,index);
  assert.equal(places.search('Kangyi Path 2')[0].entrance.i,253);
  assert.equal(places.search('Kangyi 6-3').length,0);
});

test('the two ways with number 6 remain distinct on the south and north rows',()=>{
  const pair=homes.filter(t=>t.sharedNumber);
  assert.deepEqual(pair.map(t=>t.zh),['康怡六街6栋（南排）','康怡六街6栋（北排）']);
  for(const q of ['Kangyi 6-6','康怡六街6号','康怡居六街6栋','Kangyi 6th Street · Block 6'])
    assert.deepEqual(places.search(q),pair,q);
  const [south,north]=pair.map(start);
  assert.equal(south.r.i,496);
  assert.equal(north.r.i,496);
  assert.ok(south.z-north.z>2.19);
  const six=homes.filter(t=>t.entrance.i===496);
  assert.equal(six.length,6);
  for(const t of six){
    const {x,z}=start(t);
    assert.ok(Math.hypot(x-t.approach[0],z-t.approach[1])<2);
  }
});

test('ride starts use the fitted stair exit and turn only onto a legal side',()=>{
  const {plans}=W.walkupLayout();
  const byRing=new Map([...plans.values()].filter(t=>t.diewu).map(t=>[t.p.join(),t]));
  let turns=0;
  for(const t of homes){
    const {x,z,r,h}=start(t),road=nearRoad(x,z);
    if(t.floors===4){
      const index=rows.flatMap(([,records])=>records).find(([i])=>
        W.pts(W.D.buildings[i][4]).join()===map.footprints[t.id].join())[0];
      const end=endApproach(index);
      assert.ok(Math.hypot(end.x-t.approach[0],end.z-t.approach[1])<.008);
      assert.equal(r.i,index===966?489:index===993?490:484);
    }else{
      const {walkup:e,diewu}=byRing.get(map.footprints[t.id].join());
      assert.ok(Math.hypot(e.x+e.nx*e.depth-t.approach[0],e.z+e.nz*e.depth-t.approach[1])<.008);
      assert.equal(r.i,diewu.roadIndex);
    }
    assert.equal(road.r.i,r.i);
    assert.ok(road.e<-.9&&Math.hypot(x-t.x,z-t.z)<36);
    if(t.turnAround){
      turns++;
      assert.ok(canReverse(r,road.at));
      const usual=ridePoint(map.mapRoads,...t.approach,r);
      assert.ok(Math.cos(h-usual.h)<-.9999);
      const one={...r,one:true};
      const original=ridePoint([one],...t.approach,one);
      assert.deepEqual(ridePoint([one],...t.approach,one,true),original);
    }
  }
  assert.ok(turns>0);
});
