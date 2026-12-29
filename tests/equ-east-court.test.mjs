import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {equPaths} from '../equ-paths.js';
import {equGardens} from '../equ-gardens.js';
import {equCars} from '../equ-parking.js';
import {drawEastCourt,eastCourtLift} from '../equ-east-court.js';
W.setData(data);
W.prepRoads();

test('the brick return links 681 to the shared walk around a planted island',()=>{
  const sites=W.D.equ.sites,paths=equPaths(sites,W.ground,W.roads);
  const cars=equCars(sites,W.ground,W.roads,paths);
  const plants=equGardens(sites,W.ground,W.roads,cars,paths);
  const trees=plants.filter(t=>t.x>=383&&t.x<390&&t.z>153&&t.z<169&&t.k<2);
  assert.equal(trees.length,2);
  assert.ok(trees.every(t=>!eastCourtLift(t.x,t.z)));
  for(const [x,z,X,Z] of [[372.4,150.4,394.98,150.4],[380,150.4,380,171],[380,171,394.98,171]]){
    for(let i=0;i<=50;i++){
      const u=x+(X-x)*i/50,v=z+(Z-z)*i/50;
      assert.ok(paths.lift(u,v)>.07);
      for(const t of trees)assert.ok(Math.hypot(t.x-u,t.z-v)>2.3);
      for(const c of cars)assert.ok(Math.hypot(c.x-u,c.z-v)>3.4);
    }
  }
});

test('the 674 roundel follows the slope through the junction in one paving material',()=>{
  const b=new W.Buf();
  drawEastCourt({ground:W.ground,buf:name=>{assert.equal(name,'pave');return b}},W.lin);
  const [x,z]=W.roads[674].p[0];
  assert.equal(eastCourtLift(x,z),.17);
  assert.equal(eastCourtLift(x+4.6,z),0);
  assert.ok(b.ni>0&&b.ni/3<950);
  assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
});
