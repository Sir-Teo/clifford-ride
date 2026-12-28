import {noticeClear,noticeLift} from './shan-notices.js';
// Spring Garden has parallel alleys between pairs of apartment rows
// and a larger pedestrian court between the two broad western rows.
import {yueGardens,yueBlocked} from './yue-gardens.js';
import {ancillaryBlocked} from './shan-ancillary.js';
import {shanBays,shanReplaced} from './shan-parking.js';
import {shanApproachLift} from './shan-approach.js';
import {shanWalks} from './shan-site.js';
import {shanCourtBlocked,courtLift} from './shan-court.js';
import {shanParkBlocked,shanParkLift} from './shan-park.js';

const spring={
  outside:(x,z)=>x< -1365||x> -1108||z< -65||z>410,
  park:t=>noticeClear(t)||shanCourtBlocked(t)||shanParkBlocked(t)||ancillaryBlocked(t)||shanReplaced(t),
  bays:shanBays,
  wooded:true,
  lines:shanWalks
};
export const shanBlocked=(t,sites)=>yueBlocked(t,sites,spring);
export const shanGardens=(sites,roads,items)=>yueGardens(sites,roads,items,spring);

export function shanLift(x,z,sites,ground){
  if(spring.outside(x,z))return 0;
  for(const w of shanWalks){
    if(Math.abs(z-w.z)>w.width/2+1e-7)continue;
    if((x-w.kerb(z))*(x-w.x)<=0)return .16;
  }
  return courtLift(x,z)||(ground?noticeLift(x,z,ground)||shanParkLift(x,z,ground)||shanApproachLift(x,z,sites,ground):0);
}
