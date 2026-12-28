import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {segmentDistance} from '../navigation.js';
import {bankLimits,bankFloor,lakePlants,lakePaving} from '../lake-walk.js';
import {lakePromenade} from '../lake-view.js';
import {northShore,northPaving} from '../lake-north.js';
import {onPier} from '../lake-pier.js';
import {onLakePlaza,lakePlaza} from '../lake-plaza.js';
import {shoreShrubs} from '../lake-shrubs.js';
import {lookoutFloor} from '../lake-lookout.js';

W.setData(data);
W.prepRoads();
const [level,edge,holes]=data.water.find(w=>w[3]==='祈福湖');
const lake={y:level/100,o:W.pts(edge),h:holes.map(W.pts)};
const survey=data.items.filter(([x,z,k])=>x>2400&&x<6100&&z>3800&&z<8500&&k<=3)
  .map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
const wet=({x,z})=>W.inside(lake.o,x,z)&&!W.inside(lake.h[0],x,z);
const floor=(x,z)=>bankFloor(x,z,W.ground,lake.y);
const noop=()=>{};

test('the entire outer shrub row takes root above lake level and clear of existing planting',()=>{
  const items=structuredClone(survey),buffers={};
  const row=items.filter(wet),sizes=row.map(t=>t.s);
  const island=items.filter(t=>W.inside(lake.h[0],t.x,t.z));
  const before=structuredClone(island);
  assert.equal(row.length,539);
  assert.ok(row.every(t=>t.k===2));
  const site={...W,items,walls:[],mats:{},V:(...p)=>new Vector3(...p),
    buf:m=>buffers[m]??=new W.Buf(),box:noop,beam:noop,cyl:noop,solid:noop};
  lakePromenade(site,lake.y);
  northShore(site,lake.y);
  lakePlaza(site,lake.y);
  lakePlants(items,W.ground,lake.y,bankLimits(lake,W.roads[718]),W.roads,lake);
  assert.deepEqual(island,before);
  assert.deepEqual(row.map(t=>t.s),sizes);
  assert.ok(!items.some(wet));
  for(const t of row){
    const {x,z,y}=t,label=[x,z].join();
    assert.ok(items.includes(t)&&y>lake.y&&y===floor(x,z)-.08,label);
    assert.ok(!W.inside(lake.o,x,z)&&lake.o.every((p,i)=>
      segmentDistance(x,z,p,lake.o[(i+1)%lake.o.length])>1.45),label);
    assert.ok(!lakePaving(x,z)&&!northPaving(x,z,1.2)&&!onPier(x,z,1.2)&&!onLakePlaza(x,z,1.2),label);
    assert.ok(Math.hypot(x-550.2,z-697.8)>7&&lookoutFloor(x,z,1.4)==null,label);
    for(const r of [W.roads[713],W.roads[717],W.roads[718]]){
      assert.ok(r.p.slice(1).every((b,i)=>segmentDistance(x,z,r.p[i],b)>r.w*.5+1.27),label);
    }
    for(const p of items){
      if(p===t||Math.abs(p.x-x)>1.2||Math.abs(p.z-z)>1.2)continue;
      assert.ok(Math.hypot(x-p.x,z-p.z)>(p.k===2?1.17:1),label);
    }
  }
});

test('a changed export or corrected planting passes through untouched',()=>{
  const row=survey.filter(wet);
  const replaced=structuredClone(row);
  replaced[231].x=612;
  const before=structuredClone(replaced);
  shoreShrubs(replaced,lake,W.roads,noop,floor);
  assert.deepEqual(replaced,before);
  const adjusted=structuredClone(row);
  shoreShrubs(adjusted,{...lake,y:19},W.roads,noop,floor);
  assert.deepEqual(adjusted,row);
  shoreShrubs(adjusted,lake,W.roads,noop,floor);
  const placed=structuredClone(adjusted);
  shoreShrubs(adjusted,lake,W.roads,noop,floor);
  assert.deepEqual(adjusted,placed);
});
