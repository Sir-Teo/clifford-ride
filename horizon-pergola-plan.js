// 祈福天湖一街. The short end of this walk meets the pavement of 9座.
// Both branches are visible from the May 2017 cameras on this bend.
// See docs/horizon-pergola.md.
import {kerbFrame} from './kerb-frame.js';

const axis=[[1406,443.5],[1474.7,368.7],[1480.6,359.9],[1484.2,350.1],
  [1485.5,339.6],[1484.3,329.1],[1480.6,319.3]];
const frame=kerbFrame(axis,-490.58273976876865+Math.hypot(68.7,74.8));
export const vergePoint=frame.point;
export const pergolaFit=a=>a.slice(54,68).join()===axis.flat().map(v=>Math.round(v*10)).join();
const begin=488.496,end=536.37;
export function vergeStation(x,z){
  if(x<1469||x>1486||z<324||z>371)return;
  const p=frame.station(x,z,1.65,4.16);
  if(p&&p[0]>=begin-.06&&p[0]<end)return p;
}
export const verge={frame,walkStart:begin,walkEnd:end,inner:-3.378,rows:[],
  gaps:[[490.884,492.86],[521.47,523.289]]};

const a=.477,b=Math.sqrt(1-a*a),x0=1466.4,z0=354.13;
export const plaza=(u,d)=>[x0+a*u+b*d,z0-b*u+a*d];
export const local=(x,z)=>[a*(x-x0)-b*(z-z0),b*(x-x0)+a*(z-z0)];
export function parterreClear(x,z){
  if(x<1455||x>1483.8||z<325||z>370)return false;
  const [u,d]=local(x,z);
  return u> -10&&u<25&&d> -8&&d<12.25&&x<1482.38&&z<367.8||!!vergeStation(x,z);
}

export const sectors=64,radius=4.674;
const halfAngle=Math.PI/sectors,apothem=radius*Math.cos(halfAngle);
export const circle=(t,r=radius)=>plaza(r*Math.sin(t),-r*Math.cos(t));
export const deck=(x,z)=>{
  const [u,d]=local(x,z);
  return 14.349+.043*u-.066*d;
};
const door=v=>[1468.47-.463*v,341.89-.88635*v];

export const mouthStops=gap=>{
  const [s,S]=gap,m=(s+S)/2;
  // Keep the bend's true mitre even when it falls inside a gap.
  return [s,(s+m)/2,m,(S+m)/2,S,...frame.spans.map(r=>r.s).filter(t=>t>s&&t<S)].sort((a,b)=>a-b);
};
const branch=(gap,target)=>{
  const [s,S]=gap,m=(s+S)/2,stops=mouthStops(gap);
  return stops.map(q=>[vergePoint(q,3.378),target((q-m)/(S-m))]);
};
export const patioWay=branch(verge.gaps[0],v=>circle((-26-2*v)*2*halfAngle));
export const towerWay=branch(verge.gaps[1],v=>door(.87*v));
const mix=(a,b,t)=>a+t*(b-a);
function point(a,b,t){return [mix(a[0],b[0],t),mix(a[1],b[1],t)]}
export function wayPoint(way,i,t,ground){
  const [a,b]=way[i],[x,z]=point(a,b,t);
  const h=way===patioWay?deck(...b):15.359;
  const y=Math.max(ground(x,z)+.066,mix(ground(...a)+.191,h,t));
  return [x,y,z];
}
// Make rider height agree with the actual tapered paving. Both walks
// use the same subdivisions and diagonal as the rendered triangles.
export const slices=17;
function height(way,x,z,g){
  const cross=([a,b],[c,d])=>(c-a)*(z-b)-(d-b)*(x-a);
  if(cross(way[0][0],way[0][1])< -1e-8||cross(way.at(-1)[0],way.at(-1)[1])>1e-8)return;
  for(let i=1;i<way.length;i++){
    const [a,b]=way[i-1],[A,B]=way[i];
    if(cross(A,B)>1e-8||cross(a,A)>1e-8||cross(b,B)< -1e-8)continue;
    let lo=0,hi=slices;
    while(hi-lo>1){
      const j=lo+hi>>1;
      if(cross(point(a,b,j/slices),point(A,B,j/slices))<0)lo=j;
      else hi=j;
    }
    const p=point(a,b,lo/slices),q=point(A,B,lo/slices),
      r=point(A,B,hi/slices),s=point(a,b,hi/slices);
    const L=cross(p,r),first=L>=0;
    const u=first?cross(q,r):cross(r,s),v=first?-L:L,w=first?cross(p,q):cross(s,p);
    const y=(i,j)=>wayPoint(way,i,j/slices,g)[1];
    return (u*y(i-1,lo)+v*y(first?i:i-1,first?lo:hi)+w*y(i,hi))/(u+v+w);
  }
}
export const steps=Array.from({length:9},(_,i)=>circle(-1.097,radius+.426+i*.713));
export function pergolaLift(x,z,ground){
  if(x<1455||x>1483||z<335||z>367)return 0;
  const X=x-x0,Z=z-z0;
  if(Math.abs(X)<radius&&Math.abs(Z)<radius){
    const theta=Math.atan2(X,-Z)-Math.atan2(-b,a);
    if(Math.hypot(X,Z)*Math.cos(theta-Math.round((theta-halfAngle)/(2*halfAngle))*2*halfAngle-halfAngle)<=apothem)
      return deck(x,z)-ground(x,z);
  }
  if(x<1463){
    const [u,d]=local(x,z),co=Math.cos(1.097),si=Math.sin(1.097);
    const n=-u*si-d*co,i=Math.round((n-radius-.426)/.713);
    return i>=0&&i<steps.length&&Math.abs(n-radius-.426-i*.713)<=.262&&Math.abs(u*co-d*si)<.488?.069:0;
  }
  const y=z>355?height(patioWay,x,z,ground):height(towerWay,x,z,ground);
  return y==null?0:y-ground(x,z);
}
