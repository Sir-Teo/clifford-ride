import {amenityRings} from './estate-annexes.js';
import {shopRing as lakeviewShopRing} from './hujing-shop-plan.js';
import {collegeBlockFits,collegeBlockRing} from './college-verges.js';
import {yuemingRing} from './yueming-annex-plan.js';
import {ridgeWings} from './ridge-court-plan.js';
import {gateRing} from './kangyi-first-plan.js';
import {cornerRing} from './haiqing-corner-plan.js';
import {annexRing} from './haiqing-annex-plan.js';
import {funingRing} from './funing-mart-plan.js';
import {northRing} from './yihu-north-plan.js';
import {utilityRings} from './yihu-utility-plan.js';
import {luyiServiceRing} from './luyi-seven-plan.js';
import {shopRing} from './yihu-shops-plan.js';
import {sevenRing} from './yihu-east-plan.js';
import {serviceRings} from './yihu-service-plan.js';
import {bendRing} from './yihu-bend-plan.js';
import {hallRing} from './haiqing-hall-plan.js';
import {westParkRings} from './west-park-plan.js';
import {eastPlans} from './lakeview-east-plan.js';
import {fuyinRing} from './fuyin-mart-plan.js';
import {villas,replacedGardenBuilding} from './garden-lane.js';
import {shopRings,courtRings} from './mingwang-site.js';
import {platformRings,gallery,galleryWidth} from './oldyard-site.js';
import {yardApron} from './oldyard-apron.js';
import {yardLinkPlan} from './oldyard-link.js';
import {siteBuildings} from './hupan-site.js';
// The route planner opens after landmark generation. At that point the
// runtime footprints include courtyard villas and merged walk-up blocks.
// Metro entrances have dedicated geometry, so keep their surface outlines.
export function mapPlans(world){
  return siteBuildings(world.D).filter(b=>
    b!==world.metroSite?.underground&&!replacedGardenBuilding(b));
}

export function mapFootprints(world){
  const shops=world.D.mingdu?.shops??[];
  if(!world.tops?.length){
    const plans=mapPlans(world);
    return plans.map(b=>world.pts(b[4])).concat(villas.map(v=>v.p),shops,westParkRings(),[fuyinRing],eastPlans.map(t=>t.p),[hallRing,bendRing,...serviceRings,sevenRing,luyiServiceRing,shopRing,...utilityRings,northRing],world.D.funingMart?[funingRing]:[],world.D.haiqingAnnex?[annexRing]:[],world.D.haiqingCorner?[cornerRing]:[],world.D.kangyiFirst?[gateRing]:[],world.D.ridgeCourt?ridgeWings:[],world.D.yue?[yuemingRing]:[],collegeBlockFits(world)?[collegeBlockRing]:[],world.D.hujing?[lakeviewShopRing]:[],amenityRings(world));
  }
  // compact.json rounds many villas to centimetres. Draw the original group
  // once, including the two detailed rows already present in the 3D world.
  const compact=world.tops.some(t=>t.gardenVilla===true);
  const outlines=compact
    ?world.tops.filter(t=>!t.gardenVilla).map(t=>t.p).concat(villas.map(v=>v.p))
    :world.tops.map(t=>t.p);
  for(const entrance of world.metroSite?.portals??[])outlines.push(world.pts(entrance.ring));
  return outlines.concat(shops);
}

import {paintMap as paint} from './map-paint.js';
export {paintProfile} from './map-paint.js';
export const layout={shopRings,courtRings,platformRings,gallery,galleryWidth,yardApron,yardLinkPlan};
export function paintMap(canvas,world,trip,footprints=mapFootprints(world)){
  return paint(canvas,{...world,layout},trip,footprints);
}
