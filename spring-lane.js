// Road 20 runs north between the two ends of the 山泉居 loop.
// Keep the stop, double line and both tables in the same frame as the paint.
import {loopFleet,pitch} from './yiyun-parking.js';
export const springRoad=r=>r?.i===20&&r.w===7.6&&r.c===5&&r.s&&
  r.p[29]?.join()==='-1117.5,233'&&r.p[30]?.join()==='-1117.6,207.7'&&r.p[31]?.join()==='-1118,128.6';
const pivot=1050.7487477993675;
export function springPoint(d,t){
  const k=d>=pivot?4/791:1/253,v=1/Math.hypot(k,1),u=k*v;
  return [-1117.6-(d-pivot)*u+t*v,207.7-(d-pivot)*v-t*u];
}
export function springStation(x,z){
  const a=x+1117.6,b=z-207.7;
  const k=b<=0?4/791:1/253,v=1/Math.hypot(k,1),u=k*v;
  return [pivot-a*u-b*v,a*v-b*u];
}
export const rows=[
  [1034.76,-1,[[[.54,.54,.53],2],[[.86,.84,.81]],[[.093,.094,.1]]]],
  [1039.17,1,[[[.024,.028,.033]]]]
];
const pavement=(d,t)=>t>0?d>=1056&&d<=1124&&t<=9.41:
  d>=1057&&d<=1123&&t>=-6.52;
function forecourt(d,t){
  return pavement(d,t)||Math.abs(t)<=9.594&&rows.some(([a,s,p])=>s*t>0&&d>=a&&d<=a+p.length*pitch);
}
export function springLift(x,z){
  if(x< -1128||x> -1107||z<133||z>225)return 0;
  const [d,t]=springStation(x,z);
  if(Math.abs(t)<3.76||!forecourt(d,t))return 0;
  if(Math.abs(d-1102.5)<2.32&&Math.abs(t)<6.02)return 0;
  return .171;
}
export function springCut(x,z,i){
  if(i!==20||z<133||z>225)return false;
  const [d,t]=springStation(x,z);
  return Math.abs(d-1102.5)>=2.32&&Math.abs(t)<6.3&&forecourt(d,t);
}
export function springClear({x,z,k}){
  if(k>=3||x< -1128||x> -1107||z<131||z>225)return false;
  const [d,t]=springStation(x,z);
  return pavement(d,t)||d>=1034&&d<=1045;
}
export function springLane(D){
  if(!D.springApproach||D.springLane)return D;
  const old=D.items.filter(([x,z,k])=>k===4&&x>=-11151&&x<=-11149&&[1889,1765,1703,1517].includes(z));
  if(old.length!==4)return D;
  const {cars,paint}=loopFleet(rows,'springBay',springPoint);
  const changes=new Map(old.map((q,i)=>[q,cars[i]]));
  const lights=new Map([[2185,[1045.1,-4.83]],[1864,[1081.63,4.84]],[1545,[1114.2,-4.85]]]);
  for(const q of D.items)if(q[2]===3&&q[0]>-11230&&q[0]<-11120&&lights.has(q[1])){
    const [x,z]=springPoint(...lights.get(q[1]));
    changes.set(q,[Math.round(10*x),Math.round(10*z),3,q[3]]);
  }
  // Clear the obsolete trees before parking clearance checks their trunks.
  const items=D.items.filter(([x,z,k])=>k>1||!springClear({x:x/10,z:z/10,k})).map(q=>changes.get(q)??q);
  return {...D,items,springLane:{cars,paint}};
}
