import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import base from '../data/world.json' with {type:'json'};
import {parkRoute} from '../park-walk.js';
import {gardenWall,sections,edgeVerge,eastKerb} from '../qianse-edge.js';
import {northRecess} from '../qianse-recess.js';
import {seg} from '../navigation.js';

W.setData(base);
W.prepRoads();
const walls=[],globes=[],cells={},solids=[],beams=[];
const noop=()=>{};
const paint=new Proxy({},{get:()=>noop,set:()=>true});
gardenWall({...W,walls,mats:{},V:(...p)=>p,beam:(...p)=>beams.push(p),box:noop,
  buf:m=>cells[m]??=new W.Buf(),cyl:noop,ball:(...p)=>globes.push(p),
  solid:(...p)=>solids.push(p),tx:()=>({}),cv:()=>[null,paint]});
const clearance=(x,z)=>Math.min(...walls.map(([a,b,c,d])=>seg(x,z,[a,b],[c,d])[0]),
  ...solids.map(([u,v,w,h])=>Math.hypot(Math.max(0,Math.abs(x-u)-w/2),Math.max(0,Math.abs(z-v)-h/2))));

test('the park edge follows 绿怡东路 and preserves the four pedestrian openings and the mart',()=>{
  assert.equal(W.roads[580].n,'绿怡东路');
  assert.ok(Math.abs(eastKerb(-553)-105.775)<.01);
  assert.ok(sections.reduce((a,[l,r])=>a+r-l,0)>530);
  assert.ok(walls.every(([x,z])=>W.roadGap(x,z)>1.49));
  for(const [x,z] of parkRoute)assert.ok(clearance(x,z)>1.08,x+','+z);
  for(const z of [-564.265,-289,-256.8,-162.9,-12]){
    for(let x=103.8;x<109;x+=.23)assert.ok(clearance(x,z)>1.12,x+','+z);
  }
  assert.ok(clearance(eastKerb(-336.25),-336.25)<.02);
  assert.equal(globes.length,50);
  assert.ok(globes.every(([m])=>m==='martPearl'));
  assert.ok(beams.length>56);
  for(const b of Object.values(cells)){
    assert.ok(b.ni>0&&b.P.every(Number.isFinite)&&b.U.every(Number.isFinite));
  }
});

test('both scooters sit within the recessed bay with wheels above street level',()=>{
  const items=base.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
  edgeVerge(items);
  const bikes=items.slice(-2);
  for(const {k,x,z,y} of bikes){
    assert.equal(k,5);
    assert.ok(x-eastKerb(z)>.7&&x-eastKerb(z)<1.33);
    assert.ok(y-W.ground(x,z)>.14);
    assert.ok(clearance(x,z)>.32);
  }
  assert.ok(bikes[1].z-bikes[0].z>2.2);
  assert.equal(items.filter(t=>t.x===112&&t.z===-162.9&&t.k===0).length,1);
});

test('the play frame and recess share one five-globe lamp beside the cabinets',()=>{
  const all=globes.slice();
  northRecess({...W,buf:()=>new W.Buf(),box:noop,cyl:noop,solid:noop,
    sign:noop,ball:(...p)=>all.push(p)});
  const lamps=all.filter(([,,,z])=>z> -562&&z< -525);
  assert.equal(lamps.length,5);
  assert.ok(lamps.every(([m,,,z])=>m==='martPearl'&&Math.abs(z+537.18)<.5));
});
