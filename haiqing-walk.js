// A garden walk separates the two rows with their stairwells facing
// outwards. The termini match the old graph nodes. See docs/haiqing-walk.md.
import {segmentDistance} from './navigation.js';

export const gardenWalk=[
  [-789.8,277],[-778,277],[-774,276.4],[-770,274.9],[-766.5,274.3],
  [-761,274.4],[-757,275.4],[-751.5,278.5],[-748,279.5],[-743,279.6],
  [-737,278.8],[-730,276.2],[-724,274.9],[-719,274.9],[-714,275.9],
  [-708,277.8],[-702,278.8],[-697.5,278.4],[-693,277],[-688,276.3],
  [-682,276.4],[-668,278.3],[-660,278.4],[-649,276.1],[-643,275.6],
  [-634,276.5],[-622.2,276.5]
];
// Two passages between the wings lead across the grass to the winding
// path. The middle of the paved section disappears beneath the canopy.
export const passages=[
  [[-717.5,237.6],[-717.6,252],[-717.2,261],[-716.5,264],[-715,266.3],
    [-712.6,268.1],[-708.3,270.4],[-705.4,272.8],[-703.6,275.4],[-702,278.8]],
  [[-693,277],[-692.3,281],[-691.5,284],[-691.6,288.3],[-692.7,292.4],
    [-693,295.9],[-693,302],[-692.7,309.7]]
];
function near(p,x,z,d){
  for(let j=1;j<p.length;j++)if(segmentDistance(x,z,p[j-1],p[j])<d)return true;
  return false;
}
export function walkClearance(x,z,margin){
  if(x< -794||x> -618||z<230||z>316)return false;
  if(z>265&&z<289&&near(gardenWalk,x,z,margin+1.2))return true;
  return x>=-725&&x<=-684&&passages.some(p=>near(p,x,z,margin+.85));
}

export function haiqingWalk(D,graded){
  if(!D.haiqingWestBays||D.haiqingWalk||D.roads[467]?.[5].join()!=='-7898,2770,-6222,2765')return D;
  const inGarden=([x,z])=>x>=-7810&&x<=-6340&&z>=2780&&z<=2800;
  const old=D.items.filter(t=>t[2]===4&&inGarden(t)),pads=D.bays.filter(inGarden);
  if(old.length!==17||pads.length!==6||
    old.flat().reduce((n,x)=>Math.imul(31,n)+x|0,0)!==503759728)return D;
  // Three cars under the trees at the western end face the main drive.
  const bays=[[-7832,2694,157],[-7832,2726,157],[-7831,2817,157]];
  const items=D.items.filter(([x,z,k,s])=>{
    if(k===4)return !inGarden([x,z]);
    if(x< -7950||x> -6160||z<2300||z>3160)return true;
    const m=k===2?s*.0085:k===3?.24:.55;
    return !walkClearance(x/10,z/10,m)&&
      !bays.some(([X,Z])=>Math.abs(x-X)<27+m*10&&Math.abs(z-Z)<13+m*10);
  });
  bays.forEach(([x,z,a],i)=>items.push([x,z,4,i===1?a+314:a]));
  for(const t of bays)graded.add(t);
  return {...D,items,bays:D.bays.filter(t=>!inGarden(t)).concat(bays),haiqingWalk:true,
    haiqingWestPavers:new Set([...D.haiqingWestPavers,...bays])};
}

export function walkCut(x,z,i){
  return i===457&&x> -789&&Math.abs(z-277)<1.46||
    i===458&&x< -623&&Math.abs(z-276.5)<1.46||
    i===468&&z>236.6&&Math.abs(x+717.5)<1.16||
    i===459&&z<311&&Math.abs(x+692.7)<1.16;
}

export function walkLinks(){
  return passages.map(p=>({c:9,w:1.7,n:'',p}));
}
export function passageFloor(x,z){
  return x> -719&&x< -690&&z>237&&z<310&&passages.some(p=>near(p,x,z,.85));
}
