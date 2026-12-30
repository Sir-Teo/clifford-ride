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
  // Two white saloons north of the empty grass stalls, a silver one to the south.
  const bays=[[-7832,2694,157],[-7832,2726,157],[-7831,2817,157]];
  const paint=new Map();
  // The trunk hidden under the road template in the old survey belongs
  // in the hedge behind the cars. Do not shift the seeded foliage palette.
  const tree=[-7794,2704,0,75];
  const items=[];
  for(let row of D.items){
    const [x,z,k,s]=row;
    if(k===4){
      if(inGarden(row))continue;
      if(x===-7831&&z===2852){
        row=[x,z,k,471];
        paint.set(row,{parkModel:1,c:[.89,.91,.923],samplePaint:1});
      }
      if(x===-7832&&z===2630)paint.set(row,{parkModel:0,c:[.31,.022,.014],samplePaint:1});
    }else if(x>=-7950&&x<=-6160&&z>=2300&&z<=3160){
      const m=k===2?s*.0085:k===3?.24:.55;
      if(walkClearance(x/10,z/10,m)||
        bays.some(([X,Z])=>Math.abs(x-X)<27+m*10&&Math.abs(z-Z)<13+m*10))continue;
      if(k===0&&x===-7831&&z===2656)row=tree;
      if(k===2&&x===-7806&&z===2657)row=[-7792,2656,k,s];
      if(k===2&&x===-7824&&z===2658)row=[-7792,2671,k,s];
    }
    items.push(row);
  }
  bays.forEach(([x,z,a],i)=>{
    const row=[x,z,4,a+314];
    items.push(row);
    paint.set(row,{parkModel:0,c:i===2?[.541,.582,.609]:[.867,.889,.91],samplePaint:1});
  });
  // A fourth space, nose towards the garden, is visible from farther north.
  const hatch=[-7832,2663,4,157];
  bays.push([-7832,2663,157]);
  items.push(hatch);
  paint.set(hatch,{parkModel:2,c:[.149,.212,.234]});
  for(const t of bays)graded.add(t);
  const widths=new Map([[bays[0],1.589],[bays[1],1.589],[bays[2],1.652],[bays[3],1.473]]);
  return {...D,items,bays:D.bays.filter(t=>!inGarden(t)).concat(bays),haiqingWalk:true,
    gardenStalls:{paint,widths,tree},haiqingWestPavers:new Set([...D.haiqingWestPavers,...bays])};
}

export function walkCut(x,z,i){
  return i===457&&x> -789&&Math.abs(z-277.11)<2.976||
    i===458&&x< -623&&Math.abs(z-276.5)<1.46||
    // The set-back bay and bend apron lie beyond the automatic kerb cut.
    i===458&&x> -623.25&&(Math.abs(z-201.4)<1.9||z>302.75&&z<310.7)||
    i===468&&z>236.6&&Math.abs(x+717.5)<1.16||
    i===459&&z<311&&Math.abs(x+692.7)<1.16;
}

export function walkLinks(){
  return passages.map(p=>({c:9,w:1.7,n:'',p}));
}
export function passageFloor(x,z){
  return x> -719&&x< -690&&z>237&&z<310&&passages.some(p=>near(p,x,z,.85));
}
