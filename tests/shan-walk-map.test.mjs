import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import baked from '../data/map.json' with {type:'json'};
import {restoreMap} from '../map-snapshot.js';
import {mapBike} from '../map-bike.js';
import {seg,roadIndex} from '../navigation.js';
import {catalogue} from '../explore-places.js';
import {ridePoint} from '../explore-position.js';
import {springMap,springPaths} from '../shan-walk-map.js';
import {shanLift} from '../shan-gardens.js';

W.setData(raw);
W.prepRoads();
const {shan}=W.D;
const guide=springMap(shan,W.ground),paths=springPaths(shan,W.ground);
const map=restoreMap(structuredClone(baked)),{nearRoad}=roadIndex(map.mapRoads);
const inSpring=r=>r.foot&&W.inside(limits[1],...r.p[0]);
const limits=[raw.estate[0],raw.zones[4][3]].map(W.pts);
const walks=map.mapRoads.filter(inSpring);
const floor=(x,z)=>shanLift(x,z,shan.sites,W.ground);
const road=roadIndex(map.roads);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function gap([x,z],p){
  let d=Infinity;
  for(let j=1;j<p.length;j++)d=Math.min(d,seg(x,z,p[j-1],p[j])[0]);
  return d;
}

test('Spring Garden walks are baked only for the map rider and both boundaries contain their widths',()=>{
  assert.deepEqual(springPaths(null),[]);
  assert.equal(springMap(null),null);
  assert.equal(guide.start(0,0),undefined);
  assert.deepEqual(paths,baked.walks.filter(inSpring));
  assert.equal(paths.length,64);
  assert.equal(map.roads.some(r=>r.foot),false);
  assert.equal(walks.filter(r=>r.spur).length,46);
  for(const r of walks){
    assert.ok(r.len>0);
    for(let d=0;d<=r.len+.2;d+=.2){
      const [x,z]=W.at(r,d);
      for(const p of limits){
        assert.ok(W.inside(p,x,z));
        for(let j=0;j<p.length;j++)assert.ok(seg(x,z,p[j],p[(j+1)%p.length])[0]>r.w/2+.11);
      }
      // The first metres of the northern link are the existing
      // 五街 roadway. The sill and kerb coordinates round to centimetres.
      if(d<.32||d>r.len-.32)continue;
      assert.ok(floor(x,z)>.001||road.nearRoad(x,z)?.e<=.03,[x,z,r.n].join());
    }
  }
});

test('the apartment and rear walks all reach another path or a drive, including the 八街 court',()=>{
  for(const r of walks.filter(r=>r.spur)){
    const p=r.p.at(-1);
    const other=walks.some(t=>t!==r&&gap(p,t.p)<=t.w/2+.02);
    assert.ok(other||road.nearRoad(...p)?.e<.02,p.join());
  }
  const [a,b]=[[-1308.73,285],[-1263,163]];
  for(const [x,z] of [a,b,[-1292.88,264],[-1235,357],[-1246.7644,155.3]]){
    const start=guide.start(x,z);
    assert.ok(start&&Math.hypot(start.x-x,start.z-z)<.01);
    assert.ok(floor(start.x,start.z)>.15);
    assert.ok(guide.label(x,z));
    const flip=guide.start(x,z,start.h+Math.PI);
    assert.ok(Math.cos(flip.h-start.h)<-.999);
  }
  const around=guide.start(-1313,120.7);
  assert.ok(Math.hypot(around.x+1313,around.z-120.7)>5.9);
});

test('map and 3D landings agree on all through walks and avoid the poles at the mouths',()=>{
  for(const r of walks.filter(t=>!t.spur)){
    for(let d=4;d<r.len-4;d+=1.25){
      const [x,z]=W.at(r,d),p=ridePoint(map.mapRoads,x,z,r);
      const start=guide.start(x,z);
      assert.ok(start&&distance(p,start)<.07,[r.n,x,z,start?.x,start?.z].join());
      assert.ok(floor(p.x,p.z)>0,[r.n,x,z].join());
    }
  }
});

test('bilingual search separates repeated east and west plate numbers and starts the map bike',()=>{
  const places=catalogue(map,baked.pins);
  const named=places.all.filter(p=>p.r?.foot&&!p.r.qingyi);
  assert.equal(named.length,12);
  for(const text of ['山泉居三街','Shanquan 3','Spring Garden 3rd Street','山泉居九街','Shanquan 9','Spring Garden 9th Street']){
    const rows=places.search(text).filter(p=>p.type==='street');
    assert.equal(rows.length,2);
    const east=rows.find(p=>p.zh.endsWith('（东）')),west=rows.find(p=>p.en.endsWith('West'));
    assert.ok(west.x< -1194&&east.x> -1189);
  }
  for(const t of named){
    const p=ridePoint(map.mapRoads,t.x,t.z,t.r);
    assert.equal(p.r,t.r);
    const bike=mapBike(map,nearRoad,p);
    assert.equal(bike.road,t.r);
    for(let i=0;i<30;i++)bike.step(.05,1,0);
    assert.ok(bike.dist>.7&&nearRoad(bike.x,bike.z).e<.02);
  }
});
