import {onUpper,upperCars,upperLift} from './yiyun-upper.js';
export {yiyunBed} from './yiyun-upper.js';
// The upper 倚云居 gate and the second, closed fire entrance. Road
// distances increase northwards. Negative t is on the tower side.
import {kerbFrame} from './kerb-frame.js';
const axis=[[-1009.6,673.6],[-1058.9,594.3],[-1066.1,581.4],[-1072.7,568.1],[-1078.7,554.6],
  [-1084,540.7],[-1088.7,526.7],[-1092.8,512.4],[-1101.1,477.7],[-1105.6,457.2]];
const frame=kerbFrame(axis,-561.4482736291372);
export const yiyunRoad=r=>r?.i===20&&r.c===5&&r.s&&r.w===7.6&&r.p[15]?.join()==='-996.1,692'&&
  axis.every((q,i)=>r.p[16+i]?.join()===q.join());
export const yiyunPoint=(d,t)=>frame.point(d,-t);
export function yiyunStation(x,z){
  if(x< -1116||x> -1000||z<540||z>685)return;
  return loopStation(x,z,-14,54);
}
export function loopStation(x,z,lo,hi){
  const p=frame.station(x,z,lo,hi);
  if(p)return [p[0],-p[1]];
}

const white=[.868,.864,.826],silver=[.51,.508,.49],grey=[.111,.114,.127],black=[.026,.024,.03],
  blue=[.021,.064,.249],red=[.407,.013,.024],sand=[.551,.467,.364];
// The panorama sequence shows the breaks in each line and a pale
// covered car south of the table. Empty white-lined spaces are null.
export const slots=[
  [583.712,-1,[[silver],[grey],[white],null]],
  [596.1,-1,[[white,2],[white],[sand],[white]]],
  [620.1,-1,[[grey,2],[silver,4],null,null,[white],[red,2],[black],[silver,2],[grey]]],
  [651.47,-1,[null,null,null]],
  [672.76,-1,[[silver]]],
  [684.83,-1,[null,[white],[grey],[white,2],[black],[white,1],null]],
  // Leave the 月明轩 stair landings and bowed ground-floor wings
  // unobstructed. The east row begins beyond the last landing.
  [606.98,1,[[white],[white,1],null,null,[blue],[white],[black],[grey,2]]],
  [632.15,1,[[black,2],[white],[silver],[white],[red],[silver]]],
  [651.14,1,[[grey,2],[black],[black,2],[silver],[grey,2],[white],[white]]],
  [677.11,1,[[blue],[black,2],[white],[silver,4],[red],[grey],[white,2],[black,2]]]
];
export const pitch=2.91;
export const shoulders=slots.map(([a,s,places])=>[a,a+pitch*places.length,s]);
// The panorama track curves north beyond booth 129. Keep the inner
// edge parallel with the upper tower rather than extending the gate axis.
export const driveCentre=t=>613+.00775*Math.max(0,-t-29)**2;
export const aprons=[[607.74,619.65,-11,-3.76],[608.78,617.34,-26,-11],[609.61,616.56,-50,-26],
  [660.2,671.31,-9.64,-3.76],[662.32,669.21,-14.42,-9.64]];
function width(d,t){
  const s=Math.sign(t);
  if(t< -26)d-=driveCentre(t)-613;
  let w=0;
  for(const [a,b,side] of shoulders)if(s===side&&d>=a&&d<=b)w=9.594;
  for(const [a,b,t] of aprons)if(Math.sign(t)===s&&d>=a&&d<=b)w=Math.max(w,Math.abs(t));
  return w;
}
// Follow the three joined apron panels through booth 129. The other
// panels at station 665 lead to a closed fire gate. The kerbside rows
// on road 20 are parking, not a second lane.
export function yiyunDrive(x,z){
  if(x< -1144||x> -1035||z<623||z>658)return false;
  if(onUpper(x,z))return true;
  const p=yiyunStation(x,z);
  if(!p)return false;
  const [d,t]=p;
  if(t< -50||t> -3.76)return false;
  const [a,b]=aprons[t< -26?2:t< -11?1:0],u=d-driveCentre(t)+613;
  return u>=a&&u<=b;
}
export function yiyunLift(x,z){
  if(x< -1079.63&&z>=643&&z<=658){const h=upperLift(x,z);if(h)return h}
  const p=yiyunStation(x,z);
  if(!p)return 0;
  const [d,t]=p;
  return Math.abs(t)>=3.76&&Math.abs(t)<=width(d,t) ? .171 : 0;
}
export function yiyunCut(x,z,i){
  if(i!==20)return false;
  const p=yiyunStation(x,z);
  return !!p&&Math.abs(p[1])>3.4&&Math.abs(p[1])<6.22&&width(p[0],p[1])>0;
}
export function yiyunClear({x,z,k}){
  if(k>2)return false;
  if(onUpper(x,z,1.22))return true;
  const p=yiyunStation(x,z);
  if(!p)return false;
  const [d,t]=p;
  return d>574.23&&d<706.05&&Math.abs(t)<10.91||t<0&&
    (d>606&&d<621&&t> -51.3||d>659&&d<671.8&&t> -15.95);
}

const old=[-10299,-10332,-10397,-10463,-10496,-10528,-10561,-10591,-10621,-10650,-10704,-10729];
export function yiyunPlan(D){
  if(!D.breeze||!D.crescent||D.yiyunCourt||D.roads[20]?.[1]!==7.6||
    D.roads[20][5].slice(32,52).join()!==axis.flat().map(x=>Math.round(10*x)).join())return D;
  const original=D.items.filter(([x,z,k])=>k===4&&z>5580&&z<6400&&old.includes(x));
  if(original.length!==old.length)return D;
  const {cars,paint}=loopFleet(slots,'yiyunBay');
  const upper=upperCars(paint);
  const replace=new Map(original.map((t,i)=>[t,cars[i]]));
  const lamps=new Map([[-10293,[594.54,-4.82]],[-10389,[631.21,4.74]],[-10632,[648.34,-4.78]],[-10702,[701.74,4.77]]]);
  for(const t of D.items)if(t[2]===3&&t[1]>5500&&t[1]<6700&&lamps.has(t[0])){
    const [x,z]=yiyunPoint(...lamps.get(t[0]));
    replace.set(t,[Math.round(10*x),Math.round(10*z),3,t[3]]);
  }
  const items=D.items.filter(([x,z,k])=>k>1||!yiyunClear({x:x/10,z:z/10,k}))
    .map(t=>replace.get(t)??t).concat(cars.slice(old.length),upper);
  return {...D,items,yiyunCourt:{cars,paint,upper}};
}

export function loopFleet(rows,flag,pos=yiyunPoint){
  const cars=[],paint=new Map();
  for(const [d,s,places] of rows)for(const [i,place] of places.entries()){
    if(!place)continue;
    const a=d+(i+.5)*pitch,[x,z]=pos(a,s*6.788);
    const [u,v]=pos(a+.1,s*6.788);
    const angle=Math.atan2(z-v,u-x)+(s<0?Math.PI:0)+(place[2]?Math.PI:0);
    const car=[Math.round(x*10),Math.round(z*10),4,Math.round(100*angle)];
    cars.push(car);
    paint.set(car,{[flag]:true,parkModel:place[1]||0,c:place[0]});
  }
  return {cars,paint};
}

// Map walks only. The private drive ends at the bend beside 6栋.
// At the shuttle bay pass south of the low rail, then between it and
// the bins. Keep this module independent of the 3D pool renderer.
export function yiyunWalks(){
  const route=(w,p)=>({p:p.map(([x,z])=>[Math.round(x*100)/100,Math.round(z*100)/100]),
    w,c:8,foot:true,yiyun:true});
  const west=route(3.18,[[-1147.2,465],[-1145.3,477],[-1146.1,489],[-1142.7,498],
    [-1139,507],[-1136.3,518.46],[-1135.2,533],[-1133.8,547],[-1129.2,559],[-1129.2,574]]);
  const bridge=route(1.6,[yiyunPoint(744.9,0),yiyunPoint(744.9,-6.1),yiyunPoint(749.64,-6.1),
    [-1103.09,508.95],[-1109.36,510.43],[-1129.94,516.57],west.p[5]]);
  const drive=route(4.8,[...[0,-29,-35,-40,-45,-50].map(t=>yiyunPoint(driveCentre(t),t)),
    [-1092,653.66],[-1102,654.44],[-1119.4,654.44],[-1131,650.91],[-1144,646.78]]);
  return [drive,bridge,west];
}

// Match the rounded map centrelines at landing time, without admitting
// nearby water, hedges or parked bays. This is not a vehicle surface.
let mapWalks;
export function yiyunOnWalk(x,z){
  if(x< -1148||x> -1036||z<464||z>656)return false;
  mapWalks??=yiyunWalks();
  for(const {p} of mapWalks)for(let i=1;i<p.length;i++){
    const [a,b]=p[i-1],u=p[i][0]-a,v=p[i][1]-b;
    const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));
    if((x-a-u*t)**2+(z-b-v*t)**2<.04)return true;
  }
  return false;
}
