// Ground-plan data only. Use the game's own road revisions, campus model,
// station exclusions, courtyard transforms and vegetation clearances.
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {villas, gardenTrees, gardenBlocked, replacedGardenBuilding} from '../garden-lane.js';
import {blocksSchoolGarage} from '../school-garage.js';
import {cuiyiIndex} from '../cuiyi-site.js';
import {dquSiteIndex} from '../dqu-site.js';
import {luyiSiteIndex} from '../luyi-site.js';

W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url),'utf8')));
W.prepRoads();
const {D,pts,metroSite}=W;
const homes=dquSiteIndex(D,W),rows=luyiSiteIndex(D,W);
const buildings=[],pairs=cuiyiIndex(D.buildings,W.roads);
for(const b of D.buildings){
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
  const t={x:X/10,z:Z/10,k};
  if(gardenBlocked(t)||blocksSchoolGarage(t)||homes.blocksItem(t)||rows.blocksItem(t))continue;
  trees.push([t.x,t.z,s/100,k]);
}
const {origin,box,attribution,sport,pools}=D;
process.stdout.write(JSON.stringify({origin,box,attribution,sport,pools,trees,buildings,
  roads:W.roads.map(({c,w,p})=>[c,w,p]),estate:D.estate.map(pts),
  water:D.water.map(([,ring,holes])=>[pts(ring),holes.map(pts)]),
  areas:D.areas.map(([k,p])=>[k,pts(p)]),zones:D.zones.map(z=>pts(z[3]))}));
