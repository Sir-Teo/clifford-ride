// Only the residential court between the planted circle and the inside
// faces of the 十街 homes. Keep the boundary gate untouched. See
// docs/qingyi-tenth.md for the street-angle and aerial comparisons.
import {axialLift,axialPaving} from './qingyi-second.js';

const x0=-315.6,z0=-540.9,l=Math.hypot(.2,50.6),tx=-.2/l,tz=-50.6/l;
const xy=(u,v)=>[x0+tx*u-tz*v,z0+tz*u+tx*v];
const row=[-1,14.4,2.7,8,9.42];
const court={xy,x0,z0,margin:()=>3.82,rows:[row],walks:[],passages:[11.36],start:6,end:36};
const replaced=([x,z])=>x===-3126&&z===-5506||x===-3127&&(z===-5644||z===-5699);
export function qiTenthPlan(D){
  const r=D.roads?.[92];
  if(!D.qiTurn||D.qiTenth||r?.[0]!==7||r[1]!==5.5||r[4]!=='青怡路'||
    r[5]?.join()!=='-3156,-5409,-3158,-5915')return D;
  const bays=D.bays.filter(t=>!replaced(t));
  if(D.bays.length-bays.length!==3)return D;
  const cars=[],paint=new Map(D.qiBays.paint);
  const white=[.743,.727,.68],red=[.27,.029,.031],dark=[.042,.039,.041];
  // Leave the third stall open and alternate the way drivers backed in.
  for(const [i,model,c] of [[0,0,white],[1,2,white],[3,1,red],[4,6,white],
    [5,0,white],[6,2,dark],[7,1,white]]){
    const [x,z]=xy(row[1]+row[2]*(i+.5),-6.62);
    const car=[Math.round(x*10),Math.round(z*10),4,[0,3,4,7].includes(i)?157:-157];
    cars.push(car);
    paint.set(car,{parkModel:model,c});
  }
  let n=0;
  const items=D.items.map(t=>t[2]===4&&replaced(t)?cars[n++]:t);
  if(n!==3)return D;
  return {...D,bays,items:items.concat(cars.slice(n)),qiBays:{...D.qiBays,paint},qiTenth:{cars}};
}
export function qiTenthLift(x,z){
  if(x< -327||x> -304||z< -577.1||z> -546.8)return 0;
  const a=x-x0,b=z-z0;
  return axialLift(a*tx+b*tz,b*tx-a*tz,court);
}
export const qiTenthCut=z=>z< -546.8&&z> -577.1;
export const qiTenthPaving=site=>axialPaving(site,court);

export function qiTenthPalms(){
  // The shorter run is visible to the left of the taller palm group in
  // the southward view. Trunk spacing and the obscured stems are inferred.
  const trees=[];
  for(const [x,z,k] of [[-326.32,-558.7,1],[-326.64,-564.1,1],[-326.38,-570.3,1],
    [-305.41,-558.06,0],[-305.62,-562.19,0],[-305.35,-566.73,0],
    [-305.53,-571.03,0],[-305.48,-575.22,0]]){
    const i=trees.length;
    trees.push({x,z,k:1,s:(k?.88:.567)+.032*(i%3),azimuth:2.37*i+.43,
      stretch:(k?1.35:1.08)+.042*(i%2),c:[.84+.03*(i%3),.923,.763]});
  }
  return trees;
}
