import {thirdLift,thirdPath,thirdBlocked} from './shan-third-plan.js';
import {fifthClear} from './shan-fifth-plan.js';
import {northLift,northBlocked} from './shan-north.js';
import {eastWidth,eastBlocked} from './shan-east-plan.js';
import {westWalks,westWidth} from './shan-west-plan.js';
import {noticeClear,noticeLift} from './shan-notices.js';
// Spring Garden has parallel alleys between pairs of apartment rows
// and a larger pedestrian court between the two broad western rows.
import {yuePoint} from './yue-site.js';
import {yueGardens,yueBlocked} from './yue-gardens.js';
import {landingLift} from './shan-landing.js';
import {ancillaryBlocked} from './shan-ancillary.js';
import {shanBays,shanReplaced,shanParkingLift} from './shan-parking.js';
import {shanApproachLift} from './shan-approach.js';
import {northDoorLift} from './shan-north-doors.js';
import {shanWalks,northPalm} from './shan-site.js';
import {shanCourtBlocked,courtLift} from './shan-court.js';
import {shanParkBlocked,shanParkLift} from './shan-park.js';

const spring={
  outside:(x,z)=>x< -1365||x> -1108||z< -65||z>410,
  park:t=>thirdBlocked(t)||fifthClear(t)||northBlocked(t)||eastBlocked(t)||noticeClear(t)||shanCourtBlocked(t)||shanParkBlocked(t)||ancillaryBlocked(t)||shanReplaced(t),
  bays:shanBays,
  wooded:true,
  lines:[...shanWalks,{p:thirdPath,width:2.74}]
};
export const shanBlocked=(t,sites)=>t.k===2&&t.x>=-1207&&t.x<=-1192.4&&t.z>9.4&&t.z<17.6||
  yueBlocked(t,sites,spring);
export function shanGardens(sites,roads,items){
  const beds=yueGardens(sites,roads,northPalm(items,true),spring);
  // Two of the automatic shrubs sat on the new white corner walls.
  // Move their roots to the inside of the garden, preserving instance
  // order and the random sequence for the remaining blocks.
  for(const t of beds){
    // Open the surveyed line of sight to the tall conifer and west wall.
    if(t.k===0&&Math.hypot(t.x+1298.555,t.z-118.287)<.01){
      t.x=-1292.42;t.z=114.07;
    }
    // Keep the two north doors and the 二街 garden canopy clear.
    if(t.k===0&&t.x> -1237.1&&t.x< -1236.9&&t.z> -22&&t.z< -21.8)t.x=-1234.06;
    if(t.k!==2)continue;
    if(t.x> -1242&&t.x< -1239&&t.z> -19.4&&t.z< -19){
      const west=t.x< -1240;
      t.x=west?-1242.51:-1241.69;
      t.z=west?-20.66:-22.15;
    }
    if(t.x> -1207&&t.x< -1203&&t.z>27.4&&t.z<28)t.z-=4.29;
    if(t.x> -1203&&t.x< -1202&&t.z>250&&t.z<251)t.x-=.63;
    if(t.x> -1201&&t.x< -1200&&t.z>341&&t.z<343)t.x-=1.16;
    // Four plants beside the 三街 shade now face the outer rail.
    if(t.x> -1179.6&&t.x< -1175&&t.z>44.8&&t.z<45.4)t.z-=4.18;
    if(t.x> -1174.35&&t.x< -1174.05&&t.z>42.9&&t.z<43.5)t.z-=2.34;
    // Three east corner hedges wrap onto the inside of the tiled returns.
    if(t.x> -1177&&t.x< -1176&&t.z> -29&&t.z< -27)t.x+=.93;
    if(t.x> -1180&&t.x< -1179&&t.z>63&&t.z<64)t.x+=1.03;
    if(t.x> -1175&&t.x< -1174&&t.z>342&&t.z<343)t.x+=1.12;
  }
  // Continue the two outer shrub lines around the ends of the private
  // terraces. Only move the roots that the new patio slabs would bury.
  for(const [index,span] of [[29,5.98],[39,10.97]]){
    const s=sites[index];
    if(!s||s.source!==(index===29?5455:5465))continue;
    const under=beds.filter(t=>{
      if(t.k!==2)return false;
      const x=t.x-s.x,z=t.z-s.z,u=x*s.fz-z*s.fx,v=x*s.fx+z*s.fz;
      return u>2.44&&u<span&&v>s.depth/2&&v<s.sill+1.57;
    });
    under.sort((a,b)=>a.x-b.x).forEach((t,j)=>{
      [t.x,t.z]=yuePoint(s,4.33+1.28*j,14.14+.15*Math.sin(j*2.9));
    });
  }
  return beds;
}

export function shanLift(x,z,sites,ground){
  if(spring.outside(x,z))return 0;
  for(const w of shanWalks){
    if(Math.abs(z-w.z)>4.1)continue;
    const width=westWalks[w.up]?westWidth(w,x,z):eastWidth(w,x);
    if(Math.abs(z-w.z)>width+1e-7)continue;
    if((x-w.kerb(z))*(x-w.x)<=0)return .16;
  }
  return thirdLift(x,z)||landingLift(x,z,ground)||courtLift(x,z,ground)||(ground?northLift(x,z,ground)||northDoorLift(x,z,sites,ground)||shanParkingLift(x,z,ground)||noticeLift(x,z,ground)||shanParkLift(x,z,ground)||shanApproachLift(x,z,sites,ground):0);
}
