// Zone 7, crossroads and the curved path around 康怡居. Coordinates are
// decimetres from the pinned export. Map data © OpenStreetMap contributors,
// ODbL. See docs/footprint-sources.md and docs/floor-review.md.
import {firstRowHome} from './kangyi-first-plan.js';
import {upperFront} from './kangyi-upper.js';
import {rowPorch} from './kangyi-rows.js';
import {streetSlot} from './kangyi-slots.js';
import {northCourt,gardenStair} from './kangyi-north.js';
import {thirdHome,thirdThreshold} from './kangyi-third.js';
const boundary=[-2071,1009,-4639,1019,-4607,8428,-1660,8415,-1689,1511,-1771,1464,-1911,1341,-2014,1186];

// Keep unnamed lanes in the comparison. Assigning each house to the nearest
// *named* street would skip entire rows. No street number is in these records.
const lanes=[
  [253,'康怡径',[-3111,5637,-3229,5614,-3342,5573,-3448,5516,-3544,5445,-3629,5360,-3699,5263,-3744,5181,-3779,5094,-3803,5004,-3817,4911,-3819,4818,-3803,4679,-3762,4544,-3699,4419,-3613,4306,-3509,4209,-3389,4132,-3257,4077,-3118,4046]],
  [481,'蝶舞十街',[-4560,1432,-2012,1417,-1671,1243]],
  [482,null,[-4558,1847,-1752,1831]],
  [483,'蝶舞九街',[-4555,2284,-1749,2268]],
  [484,null,[-4553,2722,-1746,2706]],
  [485,'蝶舞八街',[-4550,3159,-1525,3141]],
  [486,null,[-4547,3596,-1740,3580]],
  [487,'蝶舞七街',[-4545,4026,-1737,4022]],
  [488,'康怡五街',[-4535,5678,-1722,5660]],
  [489,null,[-4533,6085,-1719,6066]],
  [490,'康怡三街',[-4531,6492,-1513,6471]],
  [491,null,[-4528,6899,-1714,6880]],
  [492,'康怡二街',[-4526,7306,-1711,7286]],
  [493,null,[-4524,7713,-1709,7693]],
  [494,'康怡一街',[-4521,8120,-1506,8097]],
  [495,null,[-4543,4423,-3699,4419]],
  [496,'康怡六街',[-4540,4822,-3819,4818]],
  [497,null,[-4538,5260,-3699,5263]],
];

function inDistrict(x,z){
  let inside=false;
  for(let i=0,j=boundary.length-2;i<boundary.length;j=i,i+=2){
    const a=boundary[i],b=boundary[i+1],c=boundary[j],d=boundary[j+1];
    if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))inside=!inside;
  }
  return inside;
}

// The four plain ends near 八街 and 三街 are exceptions to the
// district height override. Match the exact exported tags and rings.
export const endIds=[1062,1063,966,993];
const ends=[
  [-4525,2852,-4524,2964,-4342,2965,-4341,2836,-4525,2835],
  [-1908,2815,-1909,2944,-1725,2945,-1725,2816],
  [-4513,6297,-4330,6295,-4332,6166,-4515,6168],
  [-1887,6688,-1704,6686,-1706,6557,-1889,6559]
];
export function louvredEnd(b){
  if(b?.[0]!==1||b[1]!==6||b[2]!==1||b[3]!==''||b[5]!==2)return null;
  for(const [i,r] of ends.entries())if(r.length===b[4]?.length&&r.every((n,j)=>n===b[4][j]))return endIds[i];
  return null;
}

export function isDiewuBlock(b){
  if(b?.[0]!==1||b[1]!==6||b[2]!==1||b[3]!==''||b[5]!==2)return false;
  const ring=b[4];
  if(louvredEnd(b))return false;
  if(![8,10,24,40,48].includes(ring?.length))return false;
  const north=ring[1]<4022;
  for(let i=0;i<ring.length;i+=2){
    const z=ring[i+1];
    if((north?z>=4022:z<=4026)||!inDistrict(ring[i],z))return false;
  }
  return true;
}

// Evaluate the two long elevations, or both wings of a recessed front.
// A lane around a corner can't serve an entrance on a perpendicular wall.
function frontage(p,i){
  const [x,z]=p[i],[u,v]=p[(i+1)%p.length],width=Math.hypot(u-x,v-z);
  if(width<(p.length===24?5.8:14))return null;
  const dx=(u-x)/width,dz=(v-z)/width,mx=(x+u)/2,mz=(z+v)/2;
  let best=null;
  for(const [roadIndex,street,r] of lanes)for(let j=2;j<r.length;j+=2){
    const a=r[j-2]/10,b=r[j-1]/10,s=r[j]/10-a,t=r[j+1]/10-b;
    const f=Math.max(0,Math.min(1,((mx-a)*s+(mz-b)*t)/(s*s+t*t)));
    const X=a+f*s-mx,Z=b+f*t-mz,distance=Math.hypot(X,Z);
    const facing=(dx*Z-dz*X)/distance;
    if(facing<.7)continue;
    const score=distance+8*(1-facing);
    if(!best||score<best.score)best={frontEdge:i,width,dx,dz,roadIndex,street,score};
  }
  return best;
}

// Edge indices follow the clockwise winding in makeBuildings. The group
// is a geographic rendering choice. Both district names appear in addresses
// on street seven, and the exact administrative boundary is unknown.
export function diewuSite(building){
  if(!isDiewuBlock(building))return null;
  const ring=building[4],p=[];
  let area=0,cx=0,cz=0;
  for(let i=0;i<ring.length;i+=2){
    const j=(i+2)%ring.length;
    area+=ring[i]*ring[j+1]-ring[j]*ring[i+1];
    p.push([ring[i]/10,ring[i+1]/10]);
    cx+=ring[i]/10;cz+=ring[i+1]/10;
  }
  if(area>0)p.reverse();
  const faces=p.map((_,i)=>frontage(p,i)).filter(Boolean).sort((a,b)=>a.score-b.score);
  if(!faces.length)return null;
  const {frontEdge,width,dx,dz,roadIndex,street}=faces[0];
  const frontEdges=faces.filter(f=>f.roadIndex===roadIndex&&dx*f.dx+dz*f.dz>.98)
    .map(f=>f.frontEdge);
  const north=ring[1]<4022;
  const shape=p.length===24?'twin':p.length===12?'notched':
    p.length===20?(width>25?'wide':'deep'):'rect';
  const upper=upperFront(roadIndex,p);
  if(upper){
    const {edge,roadIndex:i}=upper,a=p[edge],b=p[(edge+1)%p.length];
    const u=b[0]-a[0],v=b[1]-a[1],L=Math.hypot(u,v);
    return {upper,inset:p.length===24,garden:true,cx:cx/p.length,cz:cz/p.length,
      side:'south',group:'kangyi',shape,frontEdge:edge,frontEdges:[edge],
      dx:u/L,dz:v/L,width:L,roadIndex:i,street:lanes.find(t=>t[0]===i)[1]};
  }
  const slot=streetSlot(roadIndex,p);
  if(slot)return {...slot,inset:true,garden:true,cx:cx/p.length,cz:cz/p.length,
    side:'south',group:'kangyi',shape};
  const northRow=northCourt(roadIndex,p),garden=gardenStair(northRow,p);
  if(garden)return {northRow,inset:true,garden:true,cx:cx/p.length,cz:cz/p.length,
    side:'south',group:'kangyi',shape,frontEdge:garden.edge,frontEdges:[garden.edge],
    dx:1,dz:0,width:garden.width,roadIndex:490,street:'康怡三街'};
  const firstRow=firstRowHome(roadIndex,p),third=thirdHome(roadIndex,p);
  const inset=!!firstRow||!!third&&thirdThreshold(p,23);
  if(inset)frontEdges.push(firstRow?0:23);
  const porch=rowPorch(roadIndex,p);
  return {porch,firstRow,northRow,third,inset,cx:cx/p.length,cz:cz/p.length,side:north?'north':'south',
    group:north?'diewu':'kangyi',shape,frontEdge,frontEdges,dx,dz,width,roadIndex,street};
}

// Return the source index only for the matched garden and stair plans.
export const kangyiGardenId=d=>d?.third||d?.northRow||d?.firstRow||d?.slotRow||d?.porch?.bi||d?.upper?.bi;
