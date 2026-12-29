import test from 'node:test';
import assert from 'node:assert/strict';
import snapshot from '../data/map.json' with {type:'json'};
import {restoreMap} from '../map-snapshot.js';
import {mapBike} from '../map-bike.js';
import {roadIndex} from '../navigation.js';
import {catalogue,districtNames} from '../explore-places.js';
import {ridePoint} from '../explore-position.js';
import {qingyiPassageAt,qingyiWalks,drawQingyi} from '../qingyi-lanes.js';
import {at} from '../road-surface.js';

const map=restoreMap(structuredClone(snapshot));
const {nearRoad}=roadIndex(map.mapRoads);
const here=districtNames(map.D.zones);
const places=catalogue(map,snapshot.pins);
const walks=map.mapRoads.filter(r=>r.qingyi);
const homes=places.all.filter(s=>s.type==='building'&&here(s.x,s.z)==='青怡居');

test('Qingyi uses the nine paved passages on the walking map and keeps traffic off them',()=>{
  assert.deepEqual(snapshot.walks.filter(r=>r.qingyi),qingyiWalks());
  assert.equal(walks.length,9);
  assert.equal(map.roads.length,1115);
  assert.ok(!map.roads.some(r=>r.qingyi||r.foot));
  for(const r of walks){
    assert.ok(r.foot&&!r.spur);
    for(const dir of [-1,1]){
      const [x,z]=at(r,dir===1?5:r.len-5);
      const bike=mapBike(map,nearRoad,ridePoint(map.mapRoads,x,z,r));
      for(let t=0;t<Math.ceil(r.len/(.05*1.8))&&bike.dist<r.len-11;t++){
        bike.step(.05,1,0);
        assert.equal(qingyiPassageAt(bike.x,bike.z)?.street,r.n);
      }
      assert.ok(bike.dist>=r.len-11,r.n+' '+dir);
    }
  }
});

test('all 166 named roofs select the correct row, including both sides of 六街',()=>{
  assert.equal(homes.length,166);
  assert.equal(new Set(homes.map(p=>p.zh)).size,166);
  const east=map.roads[78];
  let count=0;
  for(const home of homes){
    const r=home.entrance;
    assert.ok(r?.qingyi||r===east,home.zh);
    assert.ok(home.zh.startsWith(r.n));
    assert.equal(places.search(home.zh)[0],home);
    assert.equal(places.search(home.en)[0],home);
    const [,number,block]=home.en.match(/^Qingyi (\d+)\w+ Street · Block (\d+)$/);
    assert.equal(places.search('Qingyi '+number+'-'+block)[0],home);
    assert.equal(places.search('青怡居'+home.short.zh)[0],home);
    assert.ok(home.short.en.endsWith(' St · '+block));
    const p=ridePoint(map.mapRoads,home.x,home.z,r);
    if(r===east){
      count++;
      assert.ok(p.x> -270&&p.x< -195&&p.z> -249.2&&p.z< -245);
    }else assert.equal(qingyiPassageAt(p.x,p.z)?.street,r.n);
    const bike=mapBike(map,nearRoad,p);
    assert.equal(bike.road,r,home.zh);
    for(let i=0;i<22;i++)bike.step(.05,1,0);
    assert.ok(bike.dist>.6);
  }
  assert.equal(count,6);
  assert.equal(places.search('青怡居二街18栋')[0].en,'Qingyi 2nd Street · Block 18');
  assert.equal(places.search('Qingyi 6-12')[0].zh,'青怡六街12栋');
  assert.equal(places.search('青怡七街12栋')[0].en,'Qingyi 7th Street · Block 12');
  for(const text of ['Qingyi 6','青怡六街']){
    const streets=places.search(text).filter(p=>p.type==='street');
    assert.equal(streets.length,2);
    assert.equal(streets.find(p=>p.en.endsWith('East')).r,east);
    assert.ok(streets.find(p=>p.zh.endsWith('西）')).r.qingyi);
  }
  assert.ok(places.search('Shanquan 6').every(p=>!p.r?.qingyi));
});

test('the handlebar map follows the left arm and stops before the kettle island',()=>{
  const ends=[];
  const ctx={beginPath(){},moveTo(){},lineTo(x,z){ends.push([x,z])},stroke(){}};
  drawQingyi(ctx,0,0);
  assert.deepEqual(ends,[]);
  drawQingyi(ctx,-329,-245);
  assert.ok(ends.some(([x,z])=>x===-349&&z===-248.4));
  assert.ok(!ends.some(([,z])=>z< -420||z> -70));
});
