// 山泉居 faces 迎风阁 here. The local origin is the road 22 junction,
// increasing northwards with positive transverse offsets to the east.
import {loopFleet,pitch} from './yiyun-parking.js';
const axis=[[-1116.7,381.9],[-1117.5,233]];
const l=Math.hypot(.8,148.9),u=-.8/l,v=-148.9/l;
export const breezeRoad=r=>r?.i===20&&r.w===7.6&&r.c===5&&r.s&&
  axis.every((p,j)=>r.p[28+j]?.join()===p.join());
export const corner=(d,t)=>[-1116.7+d*u-t*v,381.9+d*v+t*u];
export function station(x,z){
  if(x< -1145||x> -1080||z>394||z<238)return;
  const a=x+1116.7,b=z-381.9;
  return [a*u+b*v,b*u-a*v];
}
// The photographed board identifies this frontage. Road 20 continues
// around several other estates, so do not give its whole loop this name.
export function atBreezeStreet(x,z){
  const p=station(x,z);
  return !!p&&p[0]>=4&&p[0]<=131&&p[1]>=-6&&p[1]<=13.12;
}

const white=[.87,.86,.83],silver=[.55,.54,.523],gold=[.96,.568,.01],grey=[.116,.121,.124],
  black=[.02,.023,.026],blue=[.016,.035,.118],orange=[.431,.079,.013],tan=[.512,.441,.32];
export const rows=[
  [20.67,-1,[null,null,[grey]]],
  [33.58,-1,[[black],[blue],[grey]]],
  [68.31,-1,[[silver],[white],[white],[white,2],[silver,1]]],
  [86.68,-1,[null,null,[black],null,null,[gold,4],[orange,2]]],
  [111.03,-1,[[silver],null,null,[grey],[silver],[black],[white]]],
  // Photo 4. Two pale cars and a dark one face out from the garden.
  [17.36,1,[null,null,null,[black,1,1],[white,1,1],[white,0,1],null]],
  [60.48,1,[[white,2],null,null,null,[tan]]],
  [79.13,1,[[white],null,[white],[black,2],[white],[white,2],null]],
  [112.26,1,[[white],null,[black],[silver],[silver,2],null]]
];
// The two west boxes north of the crossing meet at two low posts.
// The larger box on the eastern side carries the shuttle shelter.
export const boxes=[
  [4.69,13.89,1,'fire'],[9.74,20.46,-1,'fire'],
  [37.98,45.15,1,'clear'],[49.48,60.29,1,'bus'],
  [49.59,57.41,-1,'clear'],[57.41,68.05,-1,'fire'],[101.46,111.91,1,'fire']
];
export const landings=[[45.15,49.48,1],[45.12,49.59,-1],[13.89,17.3,1],[75.03,78.94,1]];
export const bays=rows.map(([d,s,p])=>[d,d+pitch*p.length,s]);
// Three slim bollards divide each brick walk into four gaps.
export const gardenGates=[14.8,106.8];
const pieces=[...bays,...boxes,...landings];
const onApron=(d,t)=>pieces.some(([a,b,s])=>s*t>0&&d>=a&&d<=b);
export function cornerLift(x,z){
  const p=station(x,z);
  if(!p)return 0;
  const [d,t]=p;
  if(Math.abs(t)>=3.76&&Math.abs(t)<=9.56&&onApron(d,t)){
    // Lap the zebra landing 1 cm under the 3.8 + 2.1 m footway.
    if(d>45.14&&d<49.49&&Math.abs(t)<5.89)return 0;
    return .171;
  }
  if(t>=13.12&&t<25.72&&gardenGates.some(u=>Math.abs(d-u)<3.29))return .124;
  if(t>9.56&&t<13.12&&d>2&&d<131)return .124;
  if(t< -9.56&&t> -12.01&&d>4&&d<132)return .119;
  if(t<=-12&&t> -18.28&&(d>10.67&&d<19.46||d>56.07&&d<63.58))return .116;
  return 0;
}
export function kerbCut(x,z,i){
  if(i!==20)return false;
  const p=station(x,z);
  return !!p&&(p[0]<=45.14||p[0]>=49.49)&&Math.abs(p[1])>3.48&&Math.abs(p[1])<6.22&&onApron(...p);
}
export function vergeClear({x,z,k}){
  if(k<3&&x> -1107.43&&x< -1101.8&&z>223&&z<228)return true;
  if(k>=3)return false;
  const p=station(x,z);
  if(!p)return false;
  const [d,t]=p;
  return d>=-6.5&&d<134.62&&t> -13.49&&t<14.83||
    t<0&&t> -24.22&&d> -6.44&&d<21.51||
    t>=13.1&&t<26.25&&gardenGates.some(u=>Math.abs(d-u)<4.1)||
    t<0&&t> -17.8&&d>53&&d<66;
}

const old=[3625,3501,3439,3377,3315,3129,2757,2509,2447];
export function breezeKerb(D){
  if(!D.breeze||!D.shan||D.breezeKerb||D.roads[22][5].slice(0,4).join()!=='-11167,3819,-11777,3819'||
    D.roads[20][5].slice(56,60).join()!=='-11167,3819,-11188,-186')return D;
  const template=D.items.filter(([x,z,k])=>k===4&&x> -11150&&x< -11139&&old.includes(z));
  if(template.length!==old.length)return D;
  const {cars,paint}=loopFleet(rows,'breezeBay',corner);
  const replace=new Map(template.map((p,j)=>[p,cars[j]]));
  const posts=new Map([[3784,[14.51,4.81]],[3465,[31.6,-4.81]],[3144,[75.84,4.81]],
    [2825,[84.82,-4.81]],[2504,[130.66,4.81]]]);
  for(const q of D.items)if(q[2]===3&&q[0]< -11121&&q[0]> -11220&&posts.has(q[1])){
    const [x,z]=corner(...posts.get(q[1]));
    replace.set(q,[Math.round(10*x),Math.round(10*z),3,q[3]]);
  }
  // The two canopy placeholders in this bed hid the poolside fans.
  // Retain their slots and replace only the crowns with lower palms.
  for(const q of D.items)if(q[2]===0&&(q[0]===-11002&&q[1]===3516||q[0]===-10970&&q[1]===3501))
    replace.set(q,[q[0],q[1],1,84]);
  const items=D.items.filter(([x,z,k])=>k>1||!vergeClear({x:x/10,z:z/10,k})).map(q=>replace.get(q)??q);
  items.push(...cars.slice(template.length));
  return {...D,items,breezeKerb:{cars,paint}};
}
