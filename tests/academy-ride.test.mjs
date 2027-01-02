import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {sceneBuildings} from '../hupan-site.js';
import {academyTrip,academySpeed,academyLook,academyView} from '../academy-ride.js';

W.setData(data);W.prepRoads();

test('the live planner uses the ten campus records, with both sets of courtyards open',()=>{
  const plans=new Set(sceneBuildings(W.D));
  for(const [index,original] of W.D.academy.old){
    const active=W.D.buildings[index];
    assert.ok(plans.has(active));
    if(active!==original)assert.ok(!plans.has(original));
  }
  for(const [index,x,z] of [[766,282,23],[767,305,-86],[765,369,44]]){
    assert.ok(!W.inside(W.pts(W.D.buildings[index][4]),x,z));
  }
});

test('the short ride bends from 学院路 into the northern entrance and follows each curve',()=>{
  const trip=academyTrip(W.roads);
  assert.equal(trip.turns.length,1);
  assert.ok(Math.abs(trip.turns[0].change+Math.PI/2)<.03);
  assert.deepEqual(trip.segments.map(s=>s.r.i),[192,192,409,409,409,409,409,409]);
  assert.ok(Math.abs(trip.length-272.96)<.1);
  assert.ok(trip.length/academySpeed>130);
  for(const {a,b,r,d,dir,from,to} of trip.segments){
    assert.deepEqual(W.at(r,d).slice(0,2),a);
    assert.ok(Math.abs(Math.hypot(b[0]-a[0],b[1]-a[1])-(to-from))<1e-6);
    assert.equal(dir,r.i===409?-1:1);
  }
  const [x,z]=trip.point(trip.length);
  assert.ok(Math.hypot(x-278,z+152.45)<.15);
  const turn=trip.turns[0].position;
  assert.equal(academyView(turn,trip.length-turn).pan,0);
  assert.ok(Math.abs(academyView(trip.length,0).pan-Math.PI/2)<.06);
  for(const i of [192,409]){
    const changed=W.roads.with(i,{...W.roads[i],one:1});
    assert.equal(academyTrip(changed),null);
  }
});

test('comparison links look into open spaces from above nearby roof heights',()=>{
  for(const hash of ['#track','#swim','#schoolyard','#courtyard']){
    const {x,z,p,d,yaw}=academyLook(hash);
    assert.ok(Number.isFinite(yaw)&&p>=.22&&p<=1.45&&d>=35);
    assert.ok(Math.sin(p)*d>30);
    for(const i of W.D.academy.old.keys())assert.ok(!W.inside(W.pts(W.D.buildings[i][4]),x,z));
  }
  assert.equal(academyLook('#academy'),undefined);
});
