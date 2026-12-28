// Road coordinates on the arc past 晓峰园. Positive t is towards 月明轩.
// Use joint bisectors at the vertices for both the spaces and their kerbs.
const path=[[-495.9,849.8],[-605.2,848.9],[-623.1,848.4],[-641,847.1],[-658.9,845],
  [-676.6,842],[-694.2,838.3],[-711.6,833.7],[-728.7,828.4],[-745.6,822.3],[-904.9,758.6]];
export const xiaofengRoad=r=>r?.i===20&&r.c===5&&r.s&&r.w===7.6&&r.p[1]?.join()==='-605.2,848.9'&&
  r.p[9]?.join()==='-745.6,822.3';
const spans=[];
let length=0;
for(const [i,[x,z]] of path.slice(0,-1).entries()){
  const [X,Z]=path[i+1],l=Math.hypot(X-x,Z-z),u=(X-x)/l,v=(Z-z)/l;
  const prev=spans.at(-1),a=prev?(prev.u*v-prev.v*u)/(1+prev.u*u+prev.v*v):0;
  if(prev)prev.b=-a;
  spans.push({x,z,l,u,v,d:length,a,b:0});
  length+=l;
}
export function benchPoint(d,t){
  const r=spans.find(s=>d<=s.d+s.l),j=(d-r.d)/r.l;
  const along=d-r.d+t*(r.a*(1-j)+r.b*j);
  return [r.x+along*r.u-t*r.v,r.z+along*r.v+t*r.u];
}
export function benchStation(x,z){
  if(x< -766||x> -594||z<804||z>862)return;
  for(const {x:a,z:b,l,u,v,a:p,b:q,d} of spans){
    const dx=x-a,dz=z-b,t=dz*u-dx*v;
    if(Math.abs(t)>12.55)continue;
    const j=(dx*u+dz*v-t*p)/(l+t*(q-p));
    if(j>=0&&j<=1)return [d+j*l,t];
  }
}

// Directions and paint follow the May 2017 panoramas. A gap between
// two groups is a path or a planting bed, a null within a row is a vacancy.
const silver=[.51,.5,.481],white=[.868,.864,.826],black=[.026,.024,.03],blue=[.021,.047,.126],
  red=[.407,.013,.024],grey=[.111,.114,.127],green=[.317,.649,.193],sand=[.551,.467,.364];
export const courtRows=[
  [110.12,1,[[red],[blue,2],[white]]],
  [130.97,1,[[white,2],[blue,1],[red,1],[white],[black,2],[sand,4],[blue,2]]],
  [152.84,1,[[black,2],[silver],[grey,2],[red],[black,2],[white]]],
  [176.19,1,[[grey],[red,2],[black,1],null,null,[white,2]]],
  [201.85,1,[[white,2],[white],null]],
  [215.36,1,[[white],[grey,1],null,null,null]],
  [246.32,1,[null,null,[grey]]],
  [104.13,-1,[[blue],[white,2],null,[black]]],
  [141.38,-1,[[black],[black,2],null,null,[silver],[green,1]]],
  [174.91,-1,[[sand,2],null,null,[white]]],
  [199.32,-1,[[black,2],[blue,1],[silver]]],
  [214.26,-1,[[white,4],[white],null,null]],
  [234.99,-1,[null,[white,1],null,null,null]]
];
export const spacing=2.882;
export const bays=courtRows.map(([d,s,cars])=>[d,d+cars.length*spacing,s]);
export function benchWidth(d,s){
  if(s<0&&d>=118.45&&d<=140.08)return 9.38;
  for(const [a,b,side] of bays)if(s===side&&d>=a&&d<=b)return 9.594;
  return 0;
}
export function benchLift(x,z){
  const p=benchStation(x,z);
  if(!p)return 0;
  const [d,t]=p,w=benchWidth(d,Math.sign(t));
  if(Math.abs(t)<3.77||Math.abs(t)>w)return 0;
  return .171;
}
export function benchCut(x,z,i){
  if(i!==20)return false;
  const p=benchStation(x,z);
  return !!p&&Math.abs(p[1])>3.4&&Math.abs(p[1])<6.22&&benchWidth(p[0],Math.sign(p[1]))>0;
}
export function benchClear({x,z,k}){
  if(k>2)return false;
  const p=benchStation(x,z);
  if(!p)return false;
  const [d,t]=p;
  return d>103.14&&d<258.91&&Math.abs(t)<10.77;
}

const oldCars=[-6166,-6411,-6595,-6656,-6837,-6898,-6957,-7485];
export function benchPlan(D){
  const road=D.roads[20];
  if(!D.xiaofeng||D.xiaofengCourt||road[1]!==7.6||
    road[5].slice(0,22).join()!==path.flat().map(t=>Math.round(t*10)).join())return D;
  const original=D.items.filter(([x,z,k])=>k===4&&z>=8180&&z<=8460&&oldCars.includes(x));
  if(original.length!==8)return D;
  const cars=[],paint=new Map();
  for(const [d,s,slots] of courtRows)for(const [j,slot] of slots.entries()){
    if(!slot)continue;
    const a=d+(j+.5)*spacing,[x,z]=benchPoint(a,s*6.792);
    const [X,Z]=benchPoint(a+.1,s*6.792),angle=Math.atan2(z-Z,X-x)+(s===1?0:Math.PI);
    const car=[Math.round(x*10),Math.round(z*10),4,Math.round(angle*100)];
    cars.push(car);
    paint.set(car,{xiaofengBay:true,parkModel:slot[1]||0,c:slot[0]});
  }
  const lamps=new Map([[-6077,108.73],[-6401,140.76],[-6708,174.89],[-7038,197.68],[-7318,242.77]]);
  const replace=new Map(original.map((t,i)=>[t,cars[i]]));
  for(const row of D.items){
    const [x,z,k]=row;
    if(k!==3||z<8200||z>8580||!lamps.has(x))continue;
    const [X,Z]=benchPoint(lamps.get(x),x===-6401||x===-7038?-4.794:4.674);
    replace.set(row,[Math.round(X*10),Math.round(Z*10),3,row[3]]);
  }
  const items=D.items.filter(([x,z,k])=>k>1||!benchClear({x:x/10,z:z/10,k}))
    .map(t=>replace.get(t)??t).concat(cars.slice(8));
  return {...D,items,xiaofengCourt:{cars,paint}};
}
