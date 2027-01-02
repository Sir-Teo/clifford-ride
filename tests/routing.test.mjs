import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {mapPlaces,roadIndex,cruiseRoad,rideable} from '../navigation.js';
import {buildGraph,distances} from '../route-graph.js';
import {routePlanner,elevation} from '../routing.js';

W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
W.prepRoads();
const index=roadIndex(W.roads), pins=mapPlaces(W.D,W.roads);
const plan=routePlanner(W.roads,pins,index);
const near=(a,b,tolerance=1e-6)=>assert.ok(Math.abs(a-b)<tolerance,a+' vs '+b);

test('all ordered rides follow continuous, legal segments and the offline shortest distances',()=>{
  assert.equal(pins.length,20);
  const stops=pins.map(({x,z,en})=>{
    const pose=index.landing(x,z);
    return {en,...index.nearRoad(pose.x,pose.z,rideable)};
  });
  const graph=buildGraph(W.roads.filter(cruiseRoad),stops,true);
  let total=0,garden=0,count=0;
  for(const [i,a] of stops.entries()){
    const lengths=distances(graph,a.en);
    assert.equal(plan(i,i),null);
    for(const [j,b] of stops.entries()){
      if(i===j)continue;
      const trip=plan(i,j);
      assert.equal(trip.start.en,a.en);
      assert.equal(trip.finish.en,b.en);
      near(trip.length,lengths.get(b.en));
      total+=trip.length;
      if(a.en==='Qianse Garden'||b.en==='Qianse Garden')garden+=trip.length;
      count++;
      assert.equal(trip.course.length,trip.segments.length+1);
      let previous=0;
      for(const s of trip.segments){
        assert.ok(cruiseRoad(s.r));
        if(s.r.one)assert.equal(s.dir,1);
        if(s.dir<0)assert.ok(s.d-(s.to-s.from)>=(s.r.inboundEnd??0)-1e-6);
        near(s.from,previous);
        assert.ok(s.to>s.from);
        const [x,z]=W.at(s.r,s.d);
        near(x,s.a[0]);near(z,s.a[1]);
        near(Math.hypot(s.a[0]-s.b[0],s.a[1]-s.b[1]),s.to-s.from);
        previous=s.to;
      }
      near(previous,trip.length);
      const [x,z]=trip.point(trip.length);
      near(x,b.x);near(z,b.z);
      assert.ok(index.nearRoad(trip.pose.x,trip.pose.z).e<0);
      const profile=elevation(trip);
      near(profile.up-profile.down,profile.samples.at(-1)-profile.samples[0]);
      assert.ok(profile.samples.every(Number.isFinite));
      assert.equal(profile.samples.length,Math.ceil(trip.length/10)+1);
    }
  }
  assert.equal(count,380);
  // The shared junction on 绿怡南路 shortens 40 trips through 青怡路.
  // Keep the 38 trips involving 千色园 separate from the original set.
  // The 青怡六街 bend adds 1.688 m to two garden routes and 30 others.
  // Recentring 绿怡东路 changes 59 distances, preserving every road sequence.
  // The new shared node north of 青怡路 shortens 17 trips.
  // The western lane and the 康怡一街 junction shorten routes by a further 3.4 km in total.
  // The measured line of 鸿福路 shortens routes by another 59 m in total.
  // The villa lane beside 学院路 and the corner of 鸿福路 change them once more.
  near(garden,50084.879,.001);
  near(total-garden,549023.635,.001);
});

test('the trip projection can wait, reverse and reject a distant fix',()=>{
  const t=plan(3,4);
  const bike=d=>{const [x,z]=t.point(d);return {x,z}};
  let pos=0;
  for(let i=0;i<100;i++)pos=t.project(bike(0),pos).position;
  near(pos,0);
  near(t.project(bike(10),20).position,10);
  assert.ok(t.project(bike(t.length),0).gap>16);
  near(t.project(bike(t.length),t.length-2).position,t.length);
  const turn=t.turns[0];
  assert.match(t.cue(turn.position-12,'en'),/^(Left|Right) in 12 m$/);
  assert.match(t.cue(turn.position-12,'zh'),/^12 米后(左|右)转$/);
  assert.equal(t.cue(t.length,'en'),'Clifford Lake');
  assert.equal(plan(-1,4),null);
});

test('ascent and descent measure consecutive changes, with endpoints included',()=>{
  const r={length:30,point:d=>[d,0]};
  const p=elevation(r,x=>[2,12,9,10][x/10]);
  assert.deepEqual(p,{min:2,max:12,up:11,down:3,samples:[2,12,9,10]});
});

test('junctions on the same road and tightly paired turns get instructions',()=>{
  const t=plan(1,10);
  const fork=t.turns.find(v=>Math.abs(v.position-73)<1);
  assert.ok(fork && fork.change<0);
  assert.equal(t.cue(fork.position-27,'en',true),'Left ahead');
  assert.equal(t.cue(fork.position-14,'en',true),'Left ahead');
  assert.equal(t.cue(fork.position-2,'zh'),'左转');
  const pair=plan(8,2);
  assert.match(pair.cue(201,'en'),/ then /);
  assert.match(pair.cue(201,'zh'),/再/);
});
