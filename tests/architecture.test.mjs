import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {SOUTH_D_COUNT} from '../dqu-south.js';
import {HUOLI_COUNT} from '../huoli-layout.js';
import * as W from '../world.js';
import {campusModel,buildingProfile,facadeBands,facadeRow,hasEntrance,roofSupport,wallSeed} from '../architecture.js';

const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
W.setData(data);
W.prepRoads();
const buildings=W.D.buildings;

test('the four original hospital footprints keep their source records and share podium edges',()=>{
  assert.deepEqual(data.buildings.slice(918,922).map(b=>b[1]),[8,19,18,4]);
  const hospital=campusModel(data).buildings;
  assert.equal(hospital.length,data.buildings.length+2);
  assert.equal(buildings.length,hospital.length+HUOLI_COUNT+SOUTH_D_COUNT+3);
  assert.equal(buildings.at(-3),W.D.warehouse[2]);
  assert.equal(buildings.at(-2),W.D.warehouseWest);
  assert.equal(buildings.at(-1),W.D.inspectionHut);
  assert.deepEqual(buildings.slice(918,922).map(b=>[b[1],b[6].height]),
    [[5,24.5],[25,99.9],[19,78],[4,20]]);
  const [court,strip]=buildings.slice(data.buildings.length);
  assert.deepEqual([court,strip],hospital.slice(-2));
  assert.equal(court[1],6);
  assert.equal(court[6].base,919);
  assert.deepEqual(W.pts(court[4]),W.pts(buildings[919][4]).slice(13,17).reverse());
  assert.equal(strip[1],4);
  assert.deepEqual(W.pts(strip[4]).slice(0,2),W.pts(buildings[918][4]).slice(2).reverse());
  for(let i=0;i<data.buildings.length;i++){
    if(i<918||i>921)assert.equal(hospital[i],data.buildings[i]);
  }
  // A source edit or reorder suppresses the entire coupled overlay.
  const next={buildings:structuredClone(data.buildings.slice(0,922))};
  next.buildings[919][4][1]++;
  assert.equal(campusModel(next),next);
  assert.equal(campusModel(W.D),W.D);
});

test('Huoli additions follow the hospital infill and leave existing indices intact',()=>{
  const first=data.buildings.length+2;
  const additions=buildings.slice(first,first+HUOLI_COUNT);
  assert.equal(HUOLI_COUNT,3);
  assert.deepEqual(additions.map(b=>b.slice(0,2)),[[2,33],[2,33],[5,5]]);
  for(const [i,[x,z]] of [[184,-727],[184,-637],[208,-810]].entries()){
    assert(W.inside(W.pts(additions[i][4]),x,z));
  }
});

test('new hospital infill covers no exported road surface',()=>{
  const court=W.pts(buildings[data.buildings.length][4]);
  let gap=Infinity;
  for(const road of W.roads){
    for(let i=1;i<road.p.length;i++){
      const [x,z]=road.p[i-1],[u,v]=road.p[i];
      // The entire court is inside this conservative box. A separating
      // axis with road half-width clearance suffices, even for long spans.
      gap=Math.min(gap,Math.max(-267.5-Math.max(x,u),Math.min(x,u)+216.7,
        -694.7-Math.max(z,v),Math.min(z,v)+640.8)-road.w/2);
    }
  }
  assert.ok(gap>0,'road clearance '+gap);
  const items=data.items.filter(([x,z])=>W.inside(court,x/10,z/10));
  assert.equal(items.length,38);
});

test('only the five 名望天下 towers use the stepped crown',()=>{
  const zone=W.pts(data.zones.find(z=>z[0]==='祈福·名望天下')[3]);
  const selected=[];
  for(const [i,b] of buildings.entries()){
    const p=W.pts(b[4]),mean=k=>p.reduce((s,q)=>s+q[k],0)/p.length;
    const name=W.inside(zone,mean(0),mean(1))?'祈福·名望天下':'';
    if(buildingProfile(b,name).crown)selected.push(i);
  }
  assert.deepEqual(selected,[103,104,105,106,924]);
});

test('wall panels and fittings agree floor by floor with no upstairs gates',()=>{
  for(const kind of ['old','old2','old3','mid','mid2','villa','city','hi','tower']){
    const entrance=hasEntrance(kind);
    for(let first=0;first<=4;first++)for(let offset=0;offset<4;offset++){
      const seen=new Set();
      let floor=first;
      facadeBands(first,54,entrance,offset,(f,g,v,V)=>{
        assert.equal(f,floor);
        assert.equal(V-v,g-f);
        for(;floor<g;floor++){
          const row=v+floor-f;
          assert.equal(row,facadeRow(floor,entrance,offset));
          assert.ok(!seen.has(row));seen.add(row);
          if(entrance)assert.equal(row%4===0,floor===0);
          else assert.equal(row,floor+offset);
        }
      });
      assert.equal(floor,54);
    }
  }
});

test('wall seeds occupy only the spare channel and survive buffer expansion',()=>{
  const b=new W.Buf(),ids=new Set();
  for(let i=0;i<100;i++){
    const seed=wallSeed(i,1);
    ids.add(seed);
    b.quad([0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],
      [[0,0],[1,0],[1,1],[0,1]],[1,.5,.25],seed);
  }
  assert.ok(ids.size>95);
  for(let j=0;j<b.nv;j++)assert.deepEqual([...b.C.slice(4*j,4*j+4)],
    [32768,16384,8192,wallSeed(Math.floor(j/4),1)]);
});

test('roof boxes stay clear of overhangs, narrow notches and rotated edges',()=>{
  const p=[[0,0],[8,0],[8,8],[5,8],[5,3],[4,3],[4,8],[0,8]];
  for(const angle of [0,.6,-1.2]){
    const ux=Math.cos(angle),uz=Math.sin(angle);
    const fits=roofSupport(p.map(([x,z])=>[x*ux-z*uz,x*uz+z*ux]),{ux,uz});
    assert.ok(fits(2,4,1.5,3));
    assert.ok(!fits(3.5,4,3,1)); // corners inside but edge passes through notch
    assert.ok(!fits(1,2,2,1));
    assert.ok(!fits(4.5,6,.2,.2));
  }
});
