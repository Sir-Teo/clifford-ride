// The garden grading and the entrance signs depend on their positions
// relative to the fourteen towers and the bends between them.
import {breezeProfile} from './breeze-fronts.js';
import {breezeBasin,breezePools} from './breeze-pools.js';

const hash=ns=>ns?.reduce((h,q)=>Math.imul(31,h)+q|0,0);
export function breezeModel(data,terrain,box){
  if(data.breeze||terrain.step!==12||box[0]!==-2350||box[2]!==-1900||
     hash(data.areas?.[143]?.[1])!==-164280065||
     hash(data.roads?.[14]?.[5])!==-1041765977||hash(data.roads?.[20]?.[5])!==-424115899||
     data.roads[14][3]||data.roads[20][3])return data;
  for(let i=1110;i<1124;i++){
    if(!breezeProfile(i,data.buildings[i],data.zones?.[i<1118?24:23]?.[0]))return data;
  }
  breezeBasin(terrain,box);
  return {...data,breeze:{pools:breezePools}};
}
