import assert from 'node:assert/strict';
import test from 'node:test';
import raw from '../data/map.json' with {type:'json'};
import {restoreMap} from '../map-snapshot.js';
import {roadIndex,rideable,segmentDistance} from '../navigation.js';
import {ridePoint} from '../explore-position.js';
import {mapBike} from '../map-bike.js';
import {avenueLabel,avenueStops,stripeSites} from '../luyi-crossings.js';
import {catalogue} from '../explore-places.js';

const world=restoreMap(raw),ways=world.mapRoads.filter(r=>r.verge);
const {nearRoad}=roadIndex(world.mapRoads);
const line=i=>ways.find(r=>r.verge===i&&r.p.length>2);
const gap=([x,z],r)=>Math.min(...r.p.slice(1).map((b,i)=>segmentDistance(x,z,r.p[i],b)));
test('all 28 kerb turns reach the pavements and the two short rows keep their real ends',()=>{
  const avenue=line(8),east=line(580);
  for(let i=585;i<=599;i++){
    const r=line(i);
    assert.ok(gap(r.p.at(-1),east)<(east.w+r.w)/2,i+' east');
    if(i===585)assert.ok(gap(r.p[0],world.mapRoads.find(r=>r.luyi===1))<.82);
    else if(i===599)assert.ok(gap(r.p[0],avenue)>70);
    else assert.ok(gap(r.p[0],avenue)<(avenue.w+r.w)/2,i+' west');
  }
});
test('all six park zebras reach both pavements and the yellow crossing reaches the avenue walk',()=>{
  const east=world.mapRoads.find(r=>r.title?.[0]==='绿怡东路步道');
  const crossings=ways.filter(r=>r.p.length===2);
  assert.equal(crossings.length,stripeSites.length);
  assert.equal(raw.D.sitePlans.filter(([k,p])=>k==='zebra'&&gap(p[0],east)<15).length,6);
  assert.equal(raw.D.sitePlans.filter(([k])=>k==='yellowBars').length,1);
  for(const r of crossings){
    if(r.verge===8)assert.ok(gap(r.p[1],line(8))<.2);
    else{
      assert.ok(gap(r.p[0],line(580))<.21);
      assert.ok(gap(r.p[1],east)<.4);
    }
  }
});
test('both avenue shelters can be found and entered on foot from the correct side',()=>{
  const places=catalogue(world,raw.pins);
  for(const [u,v,title] of avenueStops)for(const query of title){
    const {r,x,z}=places.search(query)[0];
    assert.equal(r,line(8));
    const start=ridePoint(world.mapRoads,x,z,r);
    assert.ok(start.x>u+1&&Math.abs(start.z-v)<.01);
    assert.equal(nearRoad(x,z,rideable).r,r);
    assert.equal(avenueLabel(start.x,start.z),title);
  }
});
test('kerb routes stay off the driving graph and work both ways in the planner',()=>{
  assert.equal(ways.length,24);
  for(const r of ways){
    assert.ok(r.foot&&rideable(r)&&!world.roads.includes(r));
    for(const p of [r.p,r.p.slice().reverse()]){
      const [x,z]=p[0],walker=mapBike(world,nearRoad,{x,z,h:0});
      for(const [X,Z] of p.slice(1)){
        const d=Math.hypot(X-walker.x,Z-walker.z);
        walker.step(d/1.8,1,0,Math.atan2(X-walker.x,walker.z-Z));
        assert.ok(Math.hypot(X-walker.x,Z-walker.z)<.001,[X,Z].join());
      }
    }
  }
});
