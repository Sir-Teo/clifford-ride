// Roads and basins must still match this site before placing the gate,
// circulation or garden in absolute coordinates.
import {huoliProfile} from './huoli-fronts.js';
import {huoliPools} from './huoli-lake.js';

const hash=a=>a?.reduce((h,x)=>Math.imul(h,31)+x|0,0);
export function dynamicGarden(data){
  if(data.huoli||hash(data.areas?.[178]?.[1])!==-256343667||
      hash(data.areas?.[179]?.[1])!==1234942110||
      hash(data.roads?.[332]?.[5])!==650185029||hash(data.roads?.[570]?.[5])!==-1873475384||
      hash(data.roads?.[568]?.[5])!==1268457762||hash(data.roads?.[569]?.[5])!==-38922380)return data;
  for(let i=875;i<=886;i++)
    if(!huoliProfile(i,data.buildings[i],data.zones?.[5]?.[0]))return data;
  return {...data,huoli:{pools:huoliPools}};
}
