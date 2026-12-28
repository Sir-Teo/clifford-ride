import {fifthClear} from './shan-fifth-plan.js';
import {northLift,northBlocked} from './shan-north.js';
import {eastWidth,eastBlocked} from './shan-east-plan.js';
import {westWalks,westWidth} from './shan-west-plan.js';
import {noticeClear,noticeLift} from './shan-notices.js';
// Spring Garden has parallel alleys between pairs of apartment rows
// and a larger pedestrian court between the two broad western rows.
import {yueGardens,yueBlocked} from './yue-gardens.js';
import {ancillaryBlocked} from './shan-ancillary.js';
import {shanBays,shanReplaced,shanParkingLift} from './shan-parking.js';
import {shanApproachLift} from './shan-approach.js';
import {shanWalks} from './shan-site.js';
import {shanCourtBlocked,courtLift} from './shan-court.js';
import {shanParkBlocked,shanParkLift} from './shan-park.js';

const spring={
  outside:(x,z)=>x< -1365||x> -1108||z< -65||z>410,
  park:t=>fifthClear(t)||northBlocked(t)||eastBlocked(t)||noticeClear(t)||shanCourtBlocked(t)||shanParkBlocked(t)||ancillaryBlocked(t)||shanReplaced(t),
  bays:shanBays,
  wooded:true,
  lines:shanWalks
};
export const shanBlocked=(t,sites)=>yueBlocked(t,sites,spring);
export function shanGardens(sites,roads,items){
  const beds=yueGardens(sites,roads,items,spring);
  // Two of the automatic shrubs sat on the new white corner walls.
  // Move their roots to the inside of the garden, preserving instance
  // order and the random sequence for the remaining blocks.
  for(const t of beds){
    if(t.k!==2)continue;
    if(t.x> -1203&&t.x< -1202&&t.z>250&&t.z<251)t.x-=.63;
    if(t.x> -1201&&t.x< -1200&&t.z>341&&t.z<343)t.x-=1.16;
    // Three east corner hedges wrap onto the inside of the tiled returns.
    if(t.x> -1177&&t.x< -1176&&t.z> -29&&t.z< -27)t.x+=.93;
    if(t.x> -1180&&t.x< -1179&&t.z>63&&t.z<64)t.x+=1.03;
    if(t.x> -1175&&t.x< -1174&&t.z>342&&t.z<343)t.x+=1.12;
  }
  return beds;
}

export function shanLift(x,z,sites,ground){
  if(spring.outside(x,z))return 0;
  for(const w of shanWalks){
    if(Math.abs(z-w.z)>4.1)continue;
    const width=westWalks[w.up]?westWidth(w,x):eastWidth(w,x);
    if(Math.abs(z-w.z)>width+1e-7)continue;
    if((x-w.kerb(z))*(x-w.x)<=0)return .16;
  }
  return courtLift(x,z)||(ground?northLift(x,z,ground)||shanParkingLift(x,z,ground)||noticeLift(x,z,ground)||shanParkLift(x,z,ground)||shanApproachLift(x,z,sites,ground):0);
}
