import {entry726,onEntry726} from './entry726.js';
import {pavementProfile} from './pavement-profile.js';

// Setbacks from the survey centre. Keep inside the portal walls, then
// widen to pass the lamps along the checkpoint and the long outer bend.
const west=pavementProfile([[14,5.5],[37,5.5],[38,5.625],[318,5.625],
  [320,5.25],[410.5,5.25],[412,5.5],[619,5.625]],.035);
const east=pavementProfile([[14,5.75],[211,5.75],[212,5.625],[318,5.625],
  [320,5.25],[410.5,5.25],[413,5.75],[545,5.75],[546,5.625],[619,5.625]],.035);
// The opposite edge is occupied by angled parking. Follow the open
// side through the narrowing between 海晴居 and 康怡雅园.
const lane=pavementProfile([[0,6.18],[9,4.375],[757,4.375],[779,2.5],[852,2.5]],.035);
// The Wonderland pool interrupts the northern shoulder.
const plaza={offset:5,mix:1,turn:.035},pool={...plaza,offset:4.875};
// Follow the hospital pavement up to the crossing, moving in to pass
// the obstruction on its western corner and the two kerb drops.
const hospital=pavementProfile([[14,5.625],[105,5.625],[109.5,4.32],
  [119,4.32],[124,5.625],[244,5.625]],.025);
export const outerRoad=i=>i===327||i===726||i===191||i===474||i===567;
export const outerWalk=(i,d,side)=>i===327?hospital(d):i===726?entry726(d,side):i===191?(side>0?plaza:pool):i===474?lane(d):(side>0?west:east)(d);
export const onOuterWalk=(i,d,side)=>i===327?d>=14&&d<=244:i===726?onEntry726(d,side):i===191?
  d<=330&&(side>0?d>=33:d>=48&&(d<=156||d>=163)):
  i===474?d>=6&&d<=849:d>=18&&d<=619;

// The occupied inner bays surround the fountain. Project the survey
// polygon onto the outer footway so the last segment meets the first.
export function fountainLane([x,z],dir){
  const dx=x+706,dz=z-148.3,k=1/Math.sqrt(dx*dx+dz*dz);
  return [-706+17.85*dx*k,148.3+17.85*dz*k,dz*k*dir,-dx*k*dir];
}
