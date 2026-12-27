// 福华路 × 迎福路. The December 2022 Baidu survey runs straight through
// an open intersection. The service lane to the club is outside a narrow
// island, east of the through lanes. Keep the route vertices unchanged.
import {at} from './road-surface.js';

const arms=[
  [333,5,7.6,1,1,[[716.6,-906.4],[617.7,-908.2],[596.5,-908.9],[402.8,-908.7]]],
  [724,5,7.6,1,4,[[416.3,-900.1],[596.5,-898.3],[618.6,-898.1],[708.8,-897.4]]],
  [245,6,7.6,0,0,[[593.9,-979.8],[596.5,-908.9],[596.5,-898.3],[596.4,-881.3],[598.9,-799.4]]],
  [614,7,5.5,0,0,[[619.5,-716.1],[618.6,-898.1]]]
];

export function fitsJunction(roads){
  return arms.every(([i,c,w,one,start,points])=>{
    const r=roads[i];
    return r?.i===i&&r.c===c&&r.w===w&&r.one===one&&
      points.every(([x,z],j)=>r.p[start+j]?.[0]===x&&r.p[start+j]?.[1]===z);
  });
}

// The wings flare towards the corners. Use the same bounds for the
// pavement, removal of the old kerbs and rolling contact on the bike.
export const wings=[
  // z, Z, left/right edges at z, then left/right at Z
  [-979.8,-969,590.10,597.7,588.06,603.94],
  [-969,-961,588.06,617.41,588.32,617.46],
  [-961,-943,588.32,617.46,588.81,617.5],
  [-943,-924,588.81,605.04,589.33,605.81],
  [-924,-919,589.33,605.81,589.2,606.1],
  [-919,-913.3,589.2,606.1,585.4,610.2],
  [-943,-918,611.8,617.5,611.65,617.35],
  [-918,-913.3,611.65,617.35,610.2,621.2],
  [-913.3,-893.9,581,628.5,581,628.5],
  [-893.9,-891,587,609.5,589.81,606.71],
  [-893.9,-891,613.6,623.7,615.84,621.39]
];
export function inJunction(x,z,pad=0){
  if(x<581-pad||x>710+pad||z< -979.8-pad||z> -891+pad)return false;
  if(x>628.5&&x<=710+pad)return Math.abs(z-officeAxis(x))<=1.72+pad;
  for(const [a,b,l,r,L,R] of wings){
    if(z<a-pad||z>b+pad)continue;
    const s=Math.min(1,Math.max(0,(z-a)/(b-a)));
    if(x>=l+s*(L-l)-pad&&x<=r+s*(R-r)+pad)return true;
  }
  return false;
}
// Between the convention centre and the club the old median is a
// painted line. Retain the two mapped one-way centre lines for traffic.
export const officeAxis=x=>-903.02+(x-628)*.01298;
export const roadLevel=.194;
export function junctionLevel(z,x=0){
  if(x>628.5)return .155;
  if(z< -969)return roadLevel-.054*Math.min(1,(-969-z)/10.8);
  return z> -893?roadLevel-.012*Math.min(2,z+893):roadLevel;
}
export function blocksFuhuaJunction({x,z,k}){
  return inJunction(x,z,k===4?3.2:1.62)||
    (z> -975&&z< -915&&x>=605&&x<621.1)||
    (x>=608&&x<616.5&&z>=-894&&z< -882);
}

// The painted stop lines and the traffic simulation share these positions.
// Axis 0 covers east / west travel, axis 1 north / south. Distances increase
// in the original road direction, including on the narrow club branch.
export const approaches=[
  {road:333,axis:0,dir:1,line:628.25,cross:625.3},
  {road:724,axis:0,dir:1,line:581.52,cross:584.47},
  {road:245,axis:1,dir:1,line:-919.45,cross:-916.5},
  {road:245,axis:1,dir:-1,line:-888.32,cross:-891.82},
  {road:614,axis:1,dir:1,line:-888.32,cross:-891.82}
];
function position(r,axis,value){
  for(let i=1;i<r.p.length;i++){
    const a=r.p[i-1][axis],b=r.p[i][axis];
    if((value-a)*(value-b)<=0&&a!==b)
      return r.L[i-1]+(r.L[i]-r.L[i-1])*(value-a)/(b-a);
  }
}

// Timing is a simulation. A three-second amber is followed by an all-red
// interval long enough for a slow vehicle to clear the broad east arm.
export function phase(seconds,axis){
  const t=(seconds+30*axis)%60;
  return t<21?'green':t<24?'amber':'red';
}

export function junctionController(roads){
  if(!fitsJunction(roads))return;
  const legs=approaches.map(a=>{
    const r=roads[a.road],d=position(r,a.axis,a.line);
    const [x,z]=at(r,d);
    return {...a,r,d,x,z};
  });
  let clock=0;
  const signals=[];
  function update(dt){
    clock=(clock+dt)%60;
    for(const {axis,color,mat} of signals){
      const lit=phase(clock,axis)===color;
      mat.emissiveIntensity=lit?3.9:.018;
    }
  }
  function limit(f,front){
    if(f.x<544||f.x>666||f.z< -955||f.z> -851)return Infinity;
    const leg=legs.find(a=>a.r===f.r&&a.dir===f.dir);
    if(!leg)return Infinity;
    // Base braking on the route station rather than the smoothed mesh.
    // Clear the junction once the nose has crossed the line.
    const gap=(leg.d-f.d)*leg.dir-front;
    if(gap<-.05||gap>35)return Infinity;
    const light=phase(clock,leg.axis);
    if(light==='green'||light==='amber'&&gap<f.v*f.v/7+.16*f.v)return Infinity;
    const s=Math.max(0,gap-.52);
    return Math.min(Math.sqrt(5.6*s),1.8*s);
  }
  return {legs,signals,update,limit,light:axis=>phase(clock,axis)};
}
