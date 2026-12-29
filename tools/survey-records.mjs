import {amenityRoofs} from '../estate-annexes.js';
import {shopRoof as lakeviewShopRoof} from '../hujing-shop-plan.js';
import {collegeBlockFits,collegeBlockRoof} from '../college-verges.js';
import {yuemingRoof} from '../yueming-annex-plan.js';
import {ridgeRoofs} from '../ridge-court-plan.js';
import {gateRoof} from '../kangyi-first-plan.js';
import {cornerRoof} from '../haiqing-corner-plan.js';
import {annexRoof} from '../haiqing-annex-plan.js';
import {funingRoof} from '../funing-mart-plan.js';
import {northRoof} from '../yihu-north-plan.js';
import {utilityRoofs} from '../yihu-utility-plan.js';
import {luyiServiceRoof} from '../luyi-seven-plan.js';
import {shopRoof} from '../yihu-shops-plan.js';
import {sevenRoof} from '../yihu-east-plan.js';
import {serviceRoofs} from '../yihu-service-plan.js';
import {bendRoof} from '../yihu-bend-plan.js';
import {hallRoof} from '../haiqing-hall-plan.js';
// The game adjusts some centrelines after decoding world.json. Use the
// same geometry as the bike and record extra roofs built after landmarks.
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {westParkRoofs} from '../west-park.js';
import {eastRoofs} from '../lakeview-east-plan.js';
import {fuyinRoof} from '../fuyin-mart.js';
import {martSite} from '../qianse-mart.js';
import {rideable,cruiseRoad} from '../navigation.js';

const load=name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url),'utf8'));
const roofs=load('compact');
W.setData(load('world'));
W.prepRoads();

const roads=W.roads.map(({n,p,i,w,c,one,inboundEnd},index)=>{
  if(i!==index)throw Error('Lost road order at '+index);
  return {n,p,w,c,one:!!one,inboundEnd,ride:!!rideable(W.roads[i]),cruise:!!cruiseRoad(W.roads[i])};
});
const {x,z,length:l,depth:d}=martSite;
const lo=W.ground(x,z)+.43;
roofs.push({p:[[x,z],[x+d,z],[x+d,z+l],[x,z+l]],name:'千色园 · 便利店',floors:1,
  top:lo+4.25,lo:lo-.7,st:0});
roofs.push(...westParkRoofs(W.ground));
roofs.push(fuyinRoof(W.ground),...eastRoofs(W.ground),hallRoof(W.ground),bendRoof(W.ground),...serviceRoofs(W.ground),sevenRoof(W.ground),
  luyiServiceRoof(W.ground),shopRoof(W.ground),...utilityRoofs(W.ground),northRoof(W.ground));
if(W.D.funingMart)roofs.push(funingRoof(W.ground));
if(W.D.haiqingAnnex)roofs.push(annexRoof(W.ground));
if(W.D.haiqingCorner)roofs.push(cornerRoof(W.ground));
if(W.D.kangyiFirst)roofs.push(gateRoof(W.ground));
if(W.D.ridgeCourt)roofs.push(...ridgeRoofs());
if(W.D.yue)roofs.push(yuemingRoof(W.ground));
if(collegeBlockFits(W))roofs.push(collegeBlockRoof(W.ground));
if(W.D.hujing)roofs.push(lakeviewShopRoof(W.ground));
roofs.push(...amenityRoofs(W));
// Look up the actual runtime replacements on object identity. Displaced
// roofs can have zero area in common with their old source ring.
const replaced={};
const districts={...W.D,metro:W.metroSite};
for(const [k,t] of Object.entries(districts)){
  if(!t||typeof t!=='object'||Array.isArray(t))continue;
  W.D.buildings.forEach((b,i)=>{
    if(t===b||t.removed?.has(b)||t.replaced?.has(b)||t.underground===b||
        t.old===b||Array.isArray(t.old)&&t.old.includes(b))replaced[i]=k;
  });
}
process.stdout.write(JSON.stringify({roads,roofs,replaced}));
