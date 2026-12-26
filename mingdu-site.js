import {mingduProfile} from './mingdu-fronts.js';
import {mingduGateMap} from './mingdu-gate.js';

const hash=a=>a?.reduce((h,x)=>Math.imul(h,31)+x|0,0);
export function mingduModel(data){
  if(data.mingdu||hash(data.roads?.[20]?.[5])!==-424115899||
      hash(data.roads?.[649]?.[5])!==-307511237)return data;
  for(let i=1154;i<=1164;i++)
    if(!mingduProfile(i,data.buildings?.[i],data.zones?.[20]?.[0]))return data;
  return {...data,mingdu:{shops:mingduGateMap.shops}};
}
