import test from 'node:test';
import {westCut} from '../xueyuan-edges.js';
import {turnLift} from '../hongfu-corner-plan.js';
import {hongfuClear} from '../hongfu-street.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {roadIndex,blocksTravelLane,spatialHash} from '../navigation.js';
import {zebraCrossings} from '../tactile.js';
import {crossingSites} from '../crossing-sites.js';
import {clearMedianLamps} from '../gate-median.js';
import {clearSchoolRoofs} from '../landmarks.js';

function street(p){
  const L=[0];
  for(let i=1;i<p.length;i++)L.push(L.at(-1)+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
  return {p,L,len:L.at(-1),w:8,s:true,c:5};
}
const main=street([[0,0],[100,0]]),branch=street([[0,-20],[0,0],[0,20]]);
function things(items){
  const index=spatialHash(8);
  for(const t of items)if(t.k!==2)index.put(t.x-1.5,t.z-1.5,t.x+1.5,t.z+1.5,t);
  return index;
}
const sites=(objects=[],blocked=()=>false,roads=[main,branch])=>crossingSites(roads,blocked,things(objects));

test('a clear T junction keeps its painted distance and both two-metre approaches',()=>{
  assert.deepEqual(sites().get(main),[9]);
  for(const side of [-1,1])for(const dir of [-1,1]){
    const x=9+dir*2,z=side*5.25;
    assert.equal(sites([],(X,Z)=>Math.hypot(x-X,z-Z)<.2).size,0);
    assert.equal(sites([{x,z,k:0}]).size,0);
    assert.equal(sites([{x:x+dir,z,k:0}]).size,1);
  }
  assert.equal(sites([],(x,z)=>Math.abs(x-9)<.5&&Math.abs(z)<.2).size,0);
});

test('check lamp bases, scooters and parked cars crossing an 8 m cell boundary',()=>{
  assert.equal(sites([{x:9.4,z:-2,k:3}]).size,0);
  assert.equal(sites([{x:10.1,z:1,k:5,s:Math.PI/2}]).size,0);
  const t={x:6.25,z:0,k:4,s:Math.PI/2};
  assert(!things([t]).get(9,0).includes(t));
  assert.equal(sites([t]).size,0);
  assert.equal(sites([{...t,s:0}]).size,1);
});

test('reject a missing pavement, a bend and an encroaching side road',()=>{
  const bend=street([[0,0],[10,0],[80,50]]);
  const side=street([[13,-12],[13,-4]]);
  for(const roads of [[{...main,s:false},branch],[{...main,c:2},branch],[bend,branch],[main,branch,side]]){
    assert.equal(sites([],()=>false,roads).size,0);
  }
});

test('mapped sites retain real road keys, clear pavement and three 学院路 crossings',()=>{
  const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
  W.setData(data);
  W.prepRoads();
  const {roadH,nearRoad}=roadIndex(W.roads),buildings=spatialHash(16);
  for(const b of data.buildings)if(b!==W.metroSite.underground){
    const p=W.pts(b[4]),xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);
    buildings.put(Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs),p);
  }
  const blocked=(x,z)=>buildings.get(x,z).some(p=>W.inside(p,x,z));
  const painted=zebraCrossings(W.roads),cross=[];
  for(const [r,ds] of painted)for(const d of ds){
    const [x,z]=W.at(r,d);
    cross.push([x,z,r.w/2]);
  }
  // Match the mapped objects before procedurally placed scooters.
  const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100})).filter(t=>!hongfuClear(t)).filter(t=>
    t.k!==4||!cross.some(([x,z,h])=>Math.hypot(t.x-x,t.z-z)<h+4.6)&&!blocksTravelLane(t.x,t.z,roadH,t.s));
  clearSchoolRoofs(items);
  clearMedianLamps(items);
  const found=crossingSites(W.roads,blocked,things(items),roadH);
  assert.equal(cross.length,276);
  for(const [i,d] of [[224,210.702],[8,144.5],[580,36.85],[580,103.15],[580,254.56],[580,329.58],[580,502.14],[580,613.79]]){
    assert.ok(painted.get(W.roads[i]).includes(d));
    assert.ok(!found.get(W.roads[i])?.includes(d));
  }
  assert(!found.has(W.roads[761]));
  assert.equal([...found.values()].flat().length,146);
  assert.ok(found.get(W.roads[20]).includes(503.7));
  assert.ok(found.get(W.roads[20]).includes(724.5));
  assert.ok(found.get(W.roads[20]).includes(923.78));
  assert.ok(found.get(W.roads[20]).includes(1102.5));
  assert.ok(found.get(W.roads[4]).includes(340.1));
  assert.ok(!found.has(W.roads[461]));
  assert.equal(found.size,91);
  assert.ok(found.get(W.roads[341]).includes(31.5));
  assert.ok(found.get(W.roads[294]).includes(21.5));
  for(const r of [W.roads[333],W.roads[724]]){
    assert.ok(found.get(r)?.some(d=>Math.abs(W.at(r,d)[0]-656.85)<.001));
  }
  for(const d of [169.4,186.4])assert.ok(found.get(W.roads[620]).includes(d));
  assert.deepEqual(found.get(W.roads[621]),[9.5,68.4,166.2]);
  assert.deepEqual(found.get(W.roads[192]),[10.5,291.5,468.5]);
  const cut=W.kerbCuts(data.bays);
  for(const [r,ds] of found)for(const d of ds){
    assert(painted.get(r).includes(d));
    const h=r.w/2+1.25;
    for(let j=-20;j<=20;j++){
      const [x,z,tx,tz]=W.at(r,d+j/10);
      for(const side of [-1,1]){
        const X=x-tz*side*h,Z=z+tx*side*h;
        assert(!blocked(X,Z));
        // The corners of 鸿福路 and the villa side of 学院路 draw their own
        // kerbs, so the generic one is left out there.
        if(cut(X,Z,r,.35))assert.ok(r.i===192&&(westCut(X,Z)||d===10.5&&(X<238||turnLift(X,Z)>.2)));
        assert(nearRoad(X,Z,q=>q.c<=8).e>.35);
      }
    }
  }
});
