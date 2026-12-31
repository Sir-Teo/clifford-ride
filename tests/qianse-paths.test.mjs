import test from 'node:test';
import assert from 'node:assert/strict';
import raw from '../data/map.json' with {type:'json'};
import {restoreMap} from '../map-snapshot.js';
import {roadIndex,rideable,segmentDistance} from '../navigation.js';
import {mapBike} from '../map-bike.js';
import {ridePoint} from '../explore-position.js';
import {catalogue} from '../explore-places.js';
import {inQiansePlaza} from '../qianse.js';
import {onMartLink} from '../qianse-mart.js';
import {sunFloor} from '../qianse-sun.js';
import {playFloor} from '../qianse-play.js';
import {cascadeFloor} from '../qianse-cascade.js';
import {southPaving} from '../qianse-south.js';

const world=restoreMap(raw),paths=world.mapRoads.filter(r=>r.park);
const {nearRoad}=roadIndex(world.mapRoads);

test('the garden routes connect to the street and pass between the columns in both directions',()=>{
  assert.equal(paths.length,29);
  const pavement=paths.at(-1);
  assert.ok(pavement.len>675&&pavement.len<679);
  assert.ok(pavement.p.every(([,z],i,p)=>!i||z<p[i-1][1]));
  for(const r of paths){
    assert.ok(r.foot&&rideable(r)&&!world.roads.includes(r));
    for(const p of [r.p,r.p.slice().reverse()]){
      const [x,z]=p[0],walker=mapBike(world,nearRoad,{x,z,h:0});
      assert.equal(ridePoint(world.mapRoads,x,z,r).r,r);
      for(const [X,Z] of p.slice(1)){
        const d=Math.hypot(X-walker.x,Z-walker.z);
        walker.step(d/1.8,1,0,Math.atan2(X-walker.x,walker.z-Z));
        assert.ok(Math.hypot(X-walker.x,Z-walker.z)<.001,[X,Z].join());
      }
    }
  }
});

test('garden searches choose the correct surface and retain existing photo bookmarks',()=>{
  const places=catalogue(world,raw.pins);
  const stops=new Map();
  for(const r of paths.filter(r=>r.title)){
    for(const label of r.title){
      const p=places.search(label)[0];
      assert.ok(p.r===r,label);
      const {x,z}=ridePoint(world.mapRoads,p.x,p.z,r);
      assert.ok(nearRoad(x,z,rideable).r===r,label);
      stops.set(r.title[1],[x,z]);
    }
  }
  assert.equal(stops.size,19);
  assert.ok(inQiansePlaza(...stops.get('Colonnade')));
  assert.ok(onMartLink(...stops.get('Mart passage')));
  assert.ok(southPaving(...stops.get('Woodland shelter')));
  assert.ok(playFloor(...stops.get('Slide platform'))>28);
  assert.ok(sunFloor(...stops.get('Sun arch'))>27);
  assert.ok(cascadeFloor(...stops.get('Rock garden stairs'))>29);
  const [x,z]=stops.get('Round plaza');
  assert.ok(Math.hypot(x-120,z+256.8)<.01);
  assert.equal(places.search('千色园')[0].start,'#parkride');
  assert.equal(places.search('terrace')[0].photo,'#terrace');
});

test('street recesses meet crossings and shelter approaches meet the inner walk',()=>{
  function check(names,filter){
    const links=world.mapRoads.filter(filter);
    for(const name of names){
      const [x,z]=paths.find(r=>r.title?.[1]===name).p[0];
      assert.ok(links.some(({p})=>p.some((b,i)=>i&&segmentDistance(x,z,p[i-1],b)<.02)),name);
    }
  }
  check(['Pink tile alcove','Four steps','Lattice gate'],r=>r.verge===580&&r.p.length===2);
  check(['North shelter','Middle shelter','South shelter','N. mushroom shade','S. mushroom shade'],
    r=>r.n==='千色园');
});

test('four spotted roofs appear on the plan and roadside viewpoints face their landmarks',()=>{
  assert.equal(raw.D.sitePlans.filter(([kind])=>kind==='mushroom').length,4);
  const places=catalogue(world,raw.pins);
  for(const [name,X,Z] of [['Red bicycle',106.09,-239.98],['Striped parasol',104.94,-275.39]]){
    const p=places.search(name)[0];
    const {x,z,h}=ridePoint(world.mapRoads,p.x,p.z,p.r);
    const dx=X-x,dz=Z-z;
    assert.ok(dx*Math.sin(h)-dz*Math.cos(h)>.95*Math.hypot(dx,dz),name);
  }
});
