// Ground-plan data only. Use the game's own road revisions, campus model,
// station exclusions, courtyard transforms and vegetation clearances.
import {hupanPools,fitHupan,oldHupanPlant,sceneBuildings} from '../hupan-site.js';
import {hupanTrees} from '../hupan-trees.js';
import {haiqingGardens} from '../haiqing-gardens.js';
import {haiqingBlocked} from '../haiqing-site.js';
import {haiqingPools,haiqingBanks} from '../haiqing-park.js';
import {yueGardens,yueBlocked} from '../yue-gardens.js';
import {yuePools,yueBanks} from '../yue-park.js';
import {yuePoint} from '../yue-site.js';
import {gardenPoint,oldKangyiPlant} from '../kangyi-site.js';
import {kangyiTrees} from '../kangyi-trees.js';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {villas, gardenTrees, gardenBlocked, replacedGardenBuilding} from '../garden-lane.js';
import {blocksSchoolGarage} from '../school-garage.js';
import {cuiyiIndex} from '../cuiyi-site.js';
import {dquSiteIndex} from '../dqu-site.js';
import {luyiSiteIndex} from '../luyi-site.js';

W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url),'utf8')));
const {D,pts,metroSite}=W;
// Each revision builds on the previous scene. Unwrap them newest first.
const beforeKangyi=process.argv.includes('--without-kangyi');
const beforeHaiqing=beforeKangyi||process.argv.includes('--without-haiqing');
if(beforeHaiqing||process.argv.includes('--without-yueming')){
  D.roads=D.roads.slice(0,D.yue.start);
  delete D.yue;
}
if(beforeHaiqing)delete D.haiqing;
if(beforeKangyi){
  D.roads=D.roads.slice(0,D.kangyi.start);
  delete D.kangyi;
}
W.prepRoads();
const homes=dquSiteIndex(D,W),rows=luyiSiteIndex(D,W);
const buildings=[],pairs=cuiyiIndex(D.buildings,W.roads);
for(const b of sceneBuildings(D)){
  const pair=pairs.get(b);
  if(metroSite.replaced.has(b)||homes.skipped.has(b)||replacedGardenBuilding(b)||
      (pair&&pair.owner!==b))continue;
  buildings.push([b[0],b[1],homes.get(b)?.p??pair?.p??pts(b[4])]);
}
for(const v of villas)buildings.push([0,3,v.p]);
for(const {point:P,length:L} of metroSite.portals)
  buildings.push([7,1,[P(-3.95,0),P(3.95,0),P(3.95,-L),P(-3.95,-L)]]);
const trees=gardenTrees.filter(t=>t.k<2).map(({x,z,s,k})=>[x,z,s,k]);
for(const [X,Z,k,s] of D.items){
  if(k>1)continue;
  const t={x:X/10,z:Z/10,k,s:s/100};
  if(yueBlocked(t,D.yue?.sites)||(D.haiqing&&haiqingBlocked(t))||
     (D.kangyi&&oldKangyiPlant(t))||(D.hupan&&oldHupanPlant(t))||
     gardenBlocked(t)||blocksSchoolGarage(t)||homes.blocksItem(t)||rows.blocksItem(t))continue;
  trees.push([t.x,t.z,s/100,k]);
}
const {origin,box,attribution,sport}=D;
const privatePools=[],walks=[];
if(D.yue){
  const {sites}=D.yue;
  privatePools.push(...yuePools());
  for(const t of yueBanks())trees.push([t.x,t.z,t.s,t.k]);
  for(const t of yueGardens(sites,W.roads,D.items))if(t.k<2)trees.push([t.x,t.z,t.s,t.k]);
  for(const s of sites)
    walks.push([9,2.74,[yuePoint(s,0,s.entry*s.sill),yuePoint(s,0,s.entry*s.reach)]]);
}
if(D.haiqing){
  privatePools.push(...haiqingPools());
  for(const t of haiqingBanks())if(t.k<2)trees.push([t.x,t.z,t.s,t.k]);
  for(const t of haiqingGardens(D.haiqing.sites,W.roads,D.items))if(t.k<2)trees.push([t.x,t.z,t.s,t.k]);
  for(const s of D.haiqing.sites)
    walks.push([9,2.54,[gardenPoint(s,0,s.depth/2-2.92),gardenPoint(s,0,s.reach)]]);
}
if(D.kangyi){
  for(const t of kangyiTrees(D.kangyi.sites,W.roads))if(t.k<2)trees.push([t.x,t.z,t.s,t.k]);
}
if(D.hupan){
  const sites=Array.from(D.hupan.sites,s=>fitHupan(s,W.ground));
  for(const t of hupanTrees(sites))if(t.k<2)trees.push([t.x,t.z,t.s,t.k]);
  privatePools.push(...hupanPools.map(pool=>pool.p));
  for(const a of sites.filter(s=>s.end)){
    const b=sites.find(s=>s.front===a.front&&s.group===a.group+1&&s.start);
    if(!b)continue;
    const z=(a.z+a.pitch/2+b.z-b.pitch/2)/2;
    walks.push([9,1.56,[[a.outer,z],[a.apron,z]]]);
  }
}
process.stdout.write(JSON.stringify({origin,box,attribution,sport,pools:D.pools,privatePools,trees,buildings,
  kangyi:!!D.kangyi,
  roads:W.roads.map(({c,w,p})=>[c,w,p]).concat(walks),estate:D.estate.map(pts),
  water:D.water.map(([,ring,holes])=>[pts(ring),holes.map(pts)]),
  areas:D.areas.map(([k,p])=>[k,pts(p)]),zones:D.zones.map(z=>pts(z[3]))}));
