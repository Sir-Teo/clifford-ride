import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import {mapFootprints} from '../ride-charts.js';
import * as W from '../world.js';
import {hupanModel,hupanSites,hupanPools,fitHupan,sceneBuildings,laneX,hupanPass,hupanView} from '../hupan-site.js';

W.setData(data);
W.prepRoads();
const sites=hupanSites.map(s=>fitHupan(s,W.ground));
const {hupan}=W.D;

test('the plot overlay preserves unrelated records and stops if the subdivision changes',()=>{
  assert.equal(hupan.removed.size,77);
  assert.equal(data.pools.length-W.D.pools.length,22);
  assert.equal(sceneBuildings(W.D).length,W.D.buildings.length+1+53+17);
  assert.equal(hupanModel(W.D),W.D);
  for(const [i,b] of W.D.buildings.entries())
    if(!hupan.removed.has(b)&&!W.D.kangyi.removed.has(b)&&!W.D.haiqing.removed.has(b))assert.equal(sceneBuildings(W.D)[i],b);
  const changed={...data,buildings:data.buildings.slice()};
  changed.buildings[5689]=structuredClone(changed.buildings[5689]);
  changed.buildings[5689][4][2]++;
  assert.equal(hupanModel(changed),changed);
  const moved={...data,pools:data.pools.filter(([,z])=>z!==355)};
  assert.equal(hupanModel(moved),moved);
  const extra=[209,900,221,905];
  assert.ok(hupanModel({...data,pools:[...data.pools,extra]}).pools.includes(extra));
});

test('78 separate villas face the road in two rows of six groups',()=>{
  const zone=W.pts(data.zones[15][3]);
  const early=mapFootprints({D:W.D,metroSite:W.metroSite,pts:W.pts});
  for(const f of [1,-1]){
    const row=sites.filter(s=>s.front===f);
    const counts=Array.from({length:6},(_,i)=>row.filter(s=>s.group===i).length);
    assert.deepEqual(counts,f>0?[8,8,8,8,8,6]:[6,4,4,6,6,6]);
    for(const [i,s] of row.entries()){
      const {x,z,width,p,pitch,facade,apron}=s;
      assert.equal(i,s.index);
      assert.ok(width<pitch);
      if(i){
        const prev=row[i-1];
        assert.ok(z-prev.z>=.5*(pitch+prev.pitch)-.001);
      }
      assert.ok(f*(laneX(z)-x)>0&&f*(apron-facade)>2.9);
      assert.ok(p.every(([X,Z])=>W.inside(zone,X,Z)&&W.roadGap(X,Z)>.9));
      assert.ok(early.some(poly=>Math.abs(poly[0][1]-p[0][1])<1e-6&&
        Math.abs(poly[0][0]-p[0][0])<1e-6));
    }
  }
  assert.equal(sites.filter(s=>s.width>15).length,8);
});

test('pool decks stay level and above terrain at the corners and across the basin',()=>{
  assert.equal(hupanPools.length,46);
  assert.equal(new Set(hupanPools).size,hupanPools.length);
  for(const s of sites){
    assert.ok(s.foundation<s.deck&&s.deck<0&&s.garageY<=0);
    const ramp=s.base+s.garageY-W.ground(s.apron,s.z)-.15;
    assert.ok(ramp>0&&ramp/Math.abs(s.apron-s.facade)<.17);
    if(!s.pool)continue;
    const [x0,z0,x1,z1]=s.pool.bounds;
    assert.ok(Math.min(z0-s.z+s.pitch/2,s.z+s.pitch/2-z1)>1);
    assert.ok(s.front>0?x0>s.outer&&x1<s.back-6:x0>s.back+4&&x1<s.outer);
    for(let x=x0;x<=x1;x+=.5)for(let z=z0;z<=z1;z+=.5)
      assert.ok(s.base+s.deck>W.ground(x,z)+.18);
  }
});

test('all guided samples are on the northbound straight and the glances ease in and out',()=>{
  const road=W.roads.find(r=>r.n==='豪景西路');
  const {start,end,speed}=hupanPass;
  assert.equal(start-end,485);
  assert.ok(road.p[0][1]>start&&road.p[1][1]<end);
  for(let z=end;z<=start;z+=.25){
    const [x,Z]=W.at(road,road.L[1]*(road.p[0][1]-z)/(road.p[0][1]-road.p[1][1]));
    assert.ok(Math.hypot(laneX(z)-x,z-Z)<1e-5);
    const t=start-z;
    assert.ok(Math.abs(hupanView(t).pan-hupanView(t+.25).pan)*4*speed<.21);
  }
  assert.equal(hupanView(0).pan,0);
  assert.equal(hupanView(start-end).pan,0);
});
