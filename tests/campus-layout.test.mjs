import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {campusLayout} from '../campus-layout.js';
import {campusModel} from '../architecture.js';

const d=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
const raw=JSON.stringify([d.items,d.buildings]);
W.setData(d);
W.prepRoads();
const {buildings}=W.D;
const {items}=campusLayout(d);

test('the southwest school wing encloses two courts and a continuous central wing',()=>{
  const hospital=campusModel(d);
  const overlay=campusLayout(hospital);
  hospital.buildings.forEach((b,i)=>{
    if(b[0]!==0 && i!==766)assert.equal(overlay.buildings[i],b);
  });
  const p=W.pts(overlay.buildings[766][4]);
  for(const z of [5,42]){
    assert(!W.inside(p,282,z));
    assert(W.inside(p,265,z));
    assert(W.inside(p,300,z));
  }
  for(const z of [-6,23,53])assert(W.inside(p,282,z));
  // The source and the first campus overlay retain five storeys.
  // The school gallery shows five room bands above a separate portico.
  assert.equal(d.buildings[766][1],5);
  assert.equal(overlay.buildings[766][1],5);
  assert.equal(W.D.academy.old.get(766)[1],5);
  assert.equal(buildings[766][1],6);
  assert.equal(campusLayout(W.D),W.D);
  const next={...d,buildings:d.buildings.slice()};
  next.buildings[766]=null;
  assert.equal(campusLayout(next),next);
});

test('all sixteen double terrace rows retain their lots, heights and positions',()=>{
  let roofs=0,houses=0,changed=0;
  d.buildings.forEach(([style,,,,ring],i)=>{
    if(style!==0)return;
    const p=W.pts(ring);
    if(!p.every(([x,z])=>x>=422&&x<=594&&z>=-590&&z<=80)){
      assert.equal(d.buildings[i],buildings[i]);
      return;
    }
    houses++;
    const x=p.reduce((s,a)=>s+a[0],0)/p.length,z=p.reduce((s,a)=>s+a[1],0)/p.length;
    const tiled=z< -530 || (x>520&&z< -375);
    assert.equal(buildings[i][5],tiled?1:2);
    assert.deepEqual(buildings[i].slice(0,5),d.buildings[i].slice(0,5));
    if(tiled)roofs++;
    if(buildings[i]!==d.buildings[i])changed++;
  });
  assert.deepEqual([houses,roofs,changed],[640,112,84]);
});

test('relocated vegetation stays inside the school and off walls and courts',()=>{
  const school=buildings.filter(([k])=>k===7).map(b=>W.pts(b[4]));
  assert.equal(items.length,d.items.length);
  let moves=0;
  items.forEach((t,i)=>{
    if(t===d.items[i])return;
    moves++;
    assert(W.D.items.some(u=>u.length===t.length && u.every((v,j)=>t[j]===v)));
    assert.deepEqual(t.slice(2),d.items[i].slice(2));
    const [x,z,k]=t;
    assert(k<=2 && x>2505 && x<3985 && z> -5920 && z<700);
    assert(!school.some(p=>W.inside(p,x/10,z/10)));
    for(const [,a,b,c,e] of d.sport)assert(x<a*10||x>c*10||z<b*10||z>e*10);
    assert(Math.hypot(x/10-330.6,z/10+163.5)>4);
    assert(W.roadGap(x/10,z/10)>1);
  });
  assert.equal(moves,12);
  assert(JSON.stringify([d.items,d.buildings])===raw);
});
