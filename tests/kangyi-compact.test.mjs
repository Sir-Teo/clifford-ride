import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {compactKangyi,atKangyiDoor} from '../kangyi-compact.js';
import {gardenWalkItems,gardenWalkLift,gardenWalk} from '../kangyi-walk.js';
import {kangyiInfillLift} from '../kangyi-infill.js';

W.setData(data);
W.prepRoads();
function site(){
  const mesh={};
  return {...W,mesh,tops:[],walls:[],buf:m=>mesh[m]??=new W.Buf(),box(){}};
}

test('Twenty-one paired and sixty-nine fitted doors replace only their matched compact shells and reserve the planned entrances',()=>{
  const s=site();
  compactKangyi(s,roofs);
  assert.equal(s.tops.length,90);
  assert.equal(s.mesh.foyer.nv,(90*5+21*2)*4);
  assert.ok(s.mesh.walkupIron.nv>4*5*20*4);
  const triangles=t=>Object.values(t.mesh).reduce((sum,b)=>sum+b.ni/3,0);
  const previous=roofs.filter(t=>t.p[0][1]>605),rows=site();
  compactKangyi(rows,previous);
  assert.equal(rows.tops.length,54);
  assert.ok(triangles(s)-triangles(rows)<135000);
  const earlier=previous.filter(t=>t.p[0][1]<689||t.p[0][1]>810||
    t.p.length===24&&(t.p[0][1]>=707&&t.p[0][1]<712||t.p[0][1]>788&&t.p[0][1]<791));
  const slots=site();
  compactKangyi(slots,earlier);
  assert.equal(slots.tops.length,29);
  assert.ok(triangles(rows)-triangles(slots)<90000);
  const gardens=site(),rest=earlier.filter(t=>t.p[0][1]<694||t.p[0][1]>712);
  compactKangyi(gardens,rest);
  assert.equal(gardens.tops.length,27);
  assert.ok(triangles(slots)-triangles(gardens)<8000);
  const first=site(),south=rest.filter(t=>t.p[0][1]<775||t.p[0][1]>810);
  compactKangyi(first,south);
  assert.equal(first.tops.length,24);
  assert.ok(triangles(first)<88000);
  assert.ok(triangles(gardens)-triangles(first)<10000);
  const western=site();
  compactKangyi(western,south.filter(t=>t.p[0][0]< -320||t.p[0][1]<810));
  assert.equal(western.tops.length,21);
  assert.ok(triangles(western)<78000);
  assert.ok(triangles(first)-triangles(western)<12000);
  const third=site();
  compactKangyi(third,south.filter(t=>t.p[0][1]<810));
  assert.equal(third.tops.length,18);
  assert.ok(triangles(third)<68000);
  assert.ok(triangles(western)-triangles(third)<10000);
  assert.ok(s.walls.every(([x,z,X,Z])=>W.roadGap(x,z)>.2&&W.roadGap(X,Z)>.2));
  const items=data.items.filter(([x,z,k])=>atKangyiDoor({x:x/10,z:z/10,k}));
  assert.deepEqual(items.map(a=>a.slice(0,3)),[[-2603,6518,2]]);
  const changed=roofs.map(t=>s.tops.some(q=>q.p===t.p)?{...t,floors:7}:t);
  const other=site();
  compactKangyi(other,changed);
  assert.equal(other.tops.length,0);
  assert.equal(atKangyiDoor({x:-260.3,z:651.8,k:2}),false);
});

test('The winding path, drain and parked scooters follow the same grade as the bike',()=>{
  const s=site();
  gardenWalk(s);
  assert.equal(s.walls.length,14);
  const items=gardenWalkItems(W.ground);
  const bikes=items.filter(t=>t.k===5);
  assert.equal(bikes.length,11);
  for(const b of bikes)assert.equal(b.y,W.ground(b.x,b.z)+kangyiInfillLift(b.x,b.z,W.ground));
  for(const t of items.filter(t=>t.k!==5))assert.equal(gardenWalkLift(t.x,t.z),0);
  const check=(x,z)=>{
    assert.equal(kangyiInfillLift(x,z,W.ground),.079,[x,z].join());
    for(const t of items)assert.ok(Math.hypot(t.x-x,t.z-z)>1.25);
  };
  for(let j=0;j<=340;j++)check(-292+j/10,837.3);
  for(let j=0;j<=100;j++){
    const a=j*Math.PI/200;
    check(-258+5*Math.sin(a),842.3-5*Math.cos(a));
  }
  for(let i=0;i<s.mesh.kyPavers.nv;i++){
    const [x,y,z]=s.mesh.kyPavers.P.subarray(3*i,3*i+3);
    assert.ok(Math.abs(y-W.ground(x,z)-.079)<.001);
    assert.ok(W.roadGap(x,z)>1);
  }
});
