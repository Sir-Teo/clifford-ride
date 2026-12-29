import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {equPaths} from '../equ-paths.js';
import {equBlocked,equCars} from '../equ-parking.js';
import {equGardens} from '../equ-gardens.js';
import {equBelts} from '../equ-belts.js';
import {lakeEndBeds} from '../equ-hedges.js';

W.setData(data);
W.prepRoads();
const sites=W.D.equ.sites,paths=equPaths(sites,W.ground,W.roads);
const cars=equCars(sites,W.ground,W.roads,paths),trees=equBelts();

test('the three canopy groups leave the bank, roundel, iron fence openings and shared paths clear',()=>{
  const retained=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k}))
    .filter(t=>t.k!==2&&!equBlocked(t));
  const others=[...retained,...cars,...equGardens(sites,W.ground,W.roads,cars,paths)];
  assert.deepEqual(trees,equBelts());
  assert.equal(trees.filter(t=>t.x>133.5&&t.x<135).length,14);
  assert.equal(trees.filter(t=>Math.abs(t.x-327)<5).length,6);
  assert.equal(trees.filter(t=>t.x>403&&t.x<405&&Math.abs(t.z-176)>5).length,10);
  for(const t of trees){
    const {x,z,k,azimuth,stretch,c}=t;
    assert.equal(k,0);
    assert.ok([azimuth,stretch,...c].every(Number.isFinite));
    assert.ok(W.roadGap(x,z)>1.1&&paths.clear(x,z,1.2)&&!paths.lift(x,z));
    for(const p of [...others,...trees])if(t!==p&&p.k!==2)
      assert.ok(Math.hypot(x-p.x,z-p.z)>3.6,[x,z,p.x,p.z].join(','));
  }
});

test('湖景径 planting and parking leave all four openings and the 5.5 m lane clear',()=>{
  const ends=[154.64,196.4,238.2,278.15];
  const bays=cars.filter(c=>c.x>145&&c.x<146&&c.z>133&&c.z<309);
  const crowns=trees.filter(t=>t.x>145&&t.x<147);
  assert.equal(bays.length,5);
  assert.equal(crowns.length,10);
  for(const t of bays){
    assert.ok(t.c.every(Number.isFinite)&&Math.abs(Math.sin(t.s))<.003);
    assert.ok(ends.every(z=>Math.abs(t.z-z)>4.1));
  }
  const b=new W.Buf();
  lakeEndBeds({buf:k=>{assert.equal(k,'hedge');return b},ground:W.ground});
  assert.ok(b.nv>0&&b.nv<500&&b.ni/3<500);
  assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  for(let i=0;i<b.nv;i++){
    const [x,y,z]=b.P.subarray(3*i,3*i+3);
    assert.ok(W.roadGap(x,z)>.4&&paths.clear(x,z,.4));
    assert.ok(Math.abs(y-W.ground(x,z))<.49);
    assert.ok(ends.every(Z=>Math.abs(z-Z)>1.6));
    assert.ok(bays.every(c=>Math.abs(c.z-z)>3.2));
    assert.ok(sites.every(s=>!W.inside(s.p,x,z)));
  }
});
