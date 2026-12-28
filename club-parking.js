// The two shuttle bays outside 半山会所 use the same road frame as
// the preceding 倚云居 parking. Positive offsets face the shops.
import {pitch,loopStation,loopFleet,yiyunPoint as pos} from './yiyun-parking.js';
import {inCourt,boothWalk} from './club-court.js';
import {inLot,parkTerrace} from './club-lot.js';
import {waitingLift} from './club-waiting.js';
const white=[.864,.856,.817],black=[.018,.021,.028],grey=[.115,.121,.124],
  silver=[.52,.521,.51],red=[.229,.021,.023],blue=[.019,.057,.128],pearl=[.608,.54,.418];
export const rows=[
  [702.59,1,[[silver],[grey]]],
  [708.38,-1,[[white,2],[black],[grey,2],[silver]]],
  [729.31,1,[[white,2],[red,4],[silver,2],[black],[silver]]],
  [729.61,-1,[[pearl],[silver],[black,2]]],
  [759.85,-1,[[blue,2],[silver,1],[black,2],[black]]],
  [764.62,1,[[white],[white,2],[grey],[blue,2],[silver],[black],[grey],[silver]]],
  [776.23,-1,[[grey],[black,2],null,[red]]]
];
// Keep at least 4 m of raised pavement either side of the crossing.
export const stops=[[708.53,720.19,1],[745.68,757.34,-1]];
export const bays=rows.map(([d,s,t])=>[d,d+pitch*t.length,s]);
export const entrances=[[672.59,676.74,1,21.83]];
const pieces=[...bays.map(([a,b,s])=>[a,b,s,9.594]),...stops.map(([a,b,s])=>[a,b,s,9.3]),...entrances];
export function clubStation(x,z){
  if(x< -1118||x> -1041||z<453||z>597)return;
  return loopStation(x,z,-25,16);
}
function paved(d,t){
  return pieces.some(([a,b,s,w])=>d>=a&&d<=b&&s*t>0&&s*t<=w);
}
export function clubLift(x,z){
  if(inLot(x,z))return .171;
  const p=clubStation(x,z);
  if(p&&p[1]>0){
    const [d,t]=p;
    if(boothWalk(d,t))return .171;
    if(d>=678.69&&d<=681.942&&t>=10.15&&t<=15.54)return .222;
    if(d>670&&d<679&&inCourt(d,t))return .171;
    const h=waitingLift(d,t);
    if(h)return h;
  }
  if(p&&p[0]>=730&&p[0]<=785&&p[1]>=-11.84&&p[1]<=-10.78)return .112;
  return p&&Math.abs(p[1])>=3.76&&paved(...p) ? .171 : 0;
}
export function clubCut(x,z,i){
  if(i!==20)return false;
  const p=clubStation(x,z);
  return !!p&&Math.abs(p[1])>3.4&&Math.abs(p[1])<6.22&&paved(...p);
}
export function clubClear({x,z,k}){
  if(k>2)return false;
  if(inLot(x,z))return true;
  const p=clubStation(x,z);
  if(!p)return false;
  const [d,t]=p;
  return d>691.5&&d<733.2&&t>9.63&&t<13.7||d>691.3&&d<694.81&&t>12&&t<21.44||
    d>700.65&&d<789.04&&Math.abs(t)<10.79||
    d>669&&d<679.1&&t>5.7&&t<22.91;
}

const old=[-10799,-10820,-10840,-10876,-10908,-10923,-10937,-10981];
export function clubPlan(D){
  if(!D.yiyunCourt||D.clubKerb||!D.crescent)return D;
  const original=D.items.filter(([x,z,k])=>k===4&&z>4700&&z<5500&&old.includes(x));
  if(original.length!==old.length)return D;
  const {cars,paint}=loopFleet(rows,'clubBay');
  parkTerrace(cars,paint);
  const replace=new Map(original.map((q,i)=>[q,cars[i]]));
  const lamps=new Map([[-10899,[706.96,-4.67]],[-10905,[744.78,4.612]],[-11062,[773.59,-4.67]]]);
  for(const row of D.items)if(row[2]===3&&row[1]>4700&&row[1]<5400&&lamps.has(row[0])){
    const [x,z]=pos(...lamps.get(row[0]));
    replace.set(row,[Math.round(10*x),Math.round(10*z),3,row[3]]);
  }
  const items=D.items.filter(([x,z,k])=>k>1||!clubClear({x:x/10,z:z/10,k}))
    .map(q=>replace.get(q)??q).concat(cars.slice(old.length));
  return {...D,items,clubKerb:{cars,paint}};
}
