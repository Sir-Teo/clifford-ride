// Private drive behind 16座. Baidu drove this in May 2017. The east end
// clears the present 15座 footprint and meets the existing school road.
// See docs/yihu-link.md for the registration, photos and uncertainties.
import {garagePoint,onGarage} from './yihu-garage-plan.js';
import {kerbFrame} from './kerb-frame.js';
import {northPoint,northFrame as upper} from './yihu-north-plan.js';

export const driveAxis=[[621.6,733.7],[630.5,734],[638.48,735.36],[647.12,737.86],
  [653.99,740.51],[658.51,741.73],[662.12,741.87],[666.94,740.86],[675.22,738.06],
  [681.43,736.61],[686.22,735.87],[690.85,735.57],[694.03,735.91],[699.64,736.66]];
export const drive=kerbFrame(driveAxis);
const {point,station}=drive;
// Concrete walk behind the silver posts beside the white van.
// The far bend fades into the garden where the street views end.
export const gardenWalk=kerbFrame([[664.87,747.67],[669.4,747.25],[671.6,747.64],[673.2,748.86],[674,750.9],[674,753.6]]);
const gardenEnd=gardenWalk.spans.at(-1);
export const gardenLength=gardenEnd.s+gardenEnd.l;
export const lower=kerbFrame([[622.9,747.4],[621.6,733.7],[619.6,725.6]],Math.hypot(1.3,13.7));
export {upper};
export const driveLots=[
  [10.08,29.56,5.783],[34.85,43.92,-8.735],[43.11,50.79,5.973],[55.24,64.63,5.75]
];
export const upperLots=[[122.58,129.26,-5.876],[129.26,132.28,-6.99],[139.89,168.87,5.636]];
export const kiosk=upper.point(130.736,-5.533);
export const driveEdge=s=>3.017+Math.max(0,13-s)*.194;
// The concrete strip widens into the lake road footway at its west end.
export const noticeEdge=s=>driveEdge(s)+1.42+.32*Math.max(0,(6.6-s)/4)**2;
export const fork=[point(66,-3.017),upper.point(127.29,2.624),upper.point(138.85,2.624),point(66,3.017)];
export const mouth=[17.04,25.96];
export const apron=[garagePoint(-3.32,0),garagePoint(3.32,0),point(mouth[1],-2.944),point(mouth[0],-2.944)];
function inQuad(x,z,p){
  for(let i=0;i<4;i++){
    const [a,b]=p[i],[u,v]=p[(i+1)%4];
    if((u-a)*(z-b)-(v-b)*(x-a)>1e-7)return false;
  }
  return true;
}
function lot(s,d,rects){
  return rects.some(([a,b,w])=>s>=a&&s<=b&&d*w>0&&Math.abs(d)<=Math.abs(w));
}
function nearby(x,z){
  return x>614&&x<711&&z>700&&z<754;
}
export function linkClear({x,z,k}){
  if(k>2)return false;
  if(onGarage(x,z,1.22))return true;
  if(!nearby(x,z))return false;
  const q=station(x,z,-10.2,8.28);
  if(q&&(Math.abs(q[1])<=driveEdge(q[0])+2.2||lot(q[0],q[1]*.786,driveLots)))return true;
  const u=upper.station(x,z,-8.05,7.45);
  return !!u&&u[0]>122.5&&u[0]<169.5&&(u[1]>0||u[0]<140.8);
}
export function linkLift(x,z){
  if(!nearby(x,z))return 0;
  if(x>623&&x<633&&z>726&&z<731){
    const q=station(x,z,3.5,6.9);
    if(q&&q[0]>=2.6&&q[0]<=10.08&&q[1]>=driveEdge(q[0])&&q[1]<=noticeEdge(q[0]))return .217;
  }
  if(x>664&&x<676&&z>745&&gardenWalk.station(x,z,-1.29,1.29))return .128;
  const west=x<629&&lower.station(x,z,-4.56,4.56);
  if(west&&west[0]>=-8.67&&west[0]<=5.92)return .191;
  if(x>=685&&z>=730&&z<=741&&inQuad(x,z,fork))return .144;
  if(x>=637&&x<=647&&z>=738&&z<=744&&inQuad(x,z,apron))return .128;
  const q=station(x,z,-8.76,6.42);
  if(q){
    const [s,d]=q;
    if(s<=66&&Math.abs(d)<=driveEdge(s))return s<=12.86?.18:.144;
    if(lot(s,d,driveLots))return .128;
  }
  const u=upper.station(x,z,-7,5.65);
  return u&&Math.abs(u[1])>=2.697&&lot(...u,upperLots)?.12:0;
}
export function linkCut(x,z,i){
  if(!nearby(x,z))return false;
  if(i===5&&x>623){
    const p=lower.station(x,z,-8.12,-1.99);
    return !!p&&p[0]>-5.77&&p[0]<4.48;
  }
  if(i!==19)return false;
  const q=upper.station(x,z,-4.54,4.54);
  return !!q&&(q[1]>1.71&&q[0]>124.84&&q[0]<169||q[1]<-1.71&&q[0]>122&&q[0]<132.54);
}

export function linkPlan(D){
  if(!D.yihuNorth||D.yihuLink||D.yihuBend?.size!==9||
    D.roads[5][5].slice(-12,-6).join()!=='6229,7474,6216,7337,6196,7256'||
    D.roads[19][5].slice(16,20).join()!=='6823,7070,7265,7826')return D;
  const old=[...D.yihuBend].map(([X,Z])=>D.items.find(([x,z,k])=>k===4&&x===X&&z===Z));
  if(old.includes(undefined)||old[0][0]!==6777||old[8][0]!==7014)return D;
  const cars=[],paint=new Map(D.yihuDrive.paint),bays=new Set();
  const white=[.84,.81,.78],grey=[.31,.31,.306],black=[.026,.023,.019],navy=[.045,.051,.077];
  function add(p,s,d,dir,c,parkModel=0){
    const [x,z]=p(s,d),[a,b]=p(s-2.6,d),[A,B]=p(s+2.6,d);
    const yaw=Math.atan2(A-a,B-b)+(dir<0?Math.PI:!dir?Math.PI/2:0);
    const car=[Math.round(10*x),Math.round(10*z),4,Math.round(100*yaw)];
    paint.set(car,{c,parkModel,schoolVerge:p===northPoint&&d<0});
    cars.push(car);bays.add([car[0],car[1],car[3]]);
  }
  // The black SUV in the fork and the next silver car are set back
  // from the turn. Keep the white hatch by the booth on the far side.
  add(northPoint,165.05,4.227,-1,navy);
  add(northPoint,158.07,4.227,-1,white,2);
  add(northPoint,149.40,4.227,-1,grey);
  add(northPoint,142.997,4.227,-1,black,2);
  add(northPoint,125.988,-4.27,1,white,1);
  add(point,13.347,4.382,-1,black);
  add(point,19.343,4.382,-1,[.279,.183,.11],2);
  add(point,26.142,4.382,-1,black);
  add(point,39.568,-5.898,0,white,4);
  add(point,46.829,4.452,-1,[.502,.022,.018]);
  add(point,60.565,4.384,-1,navy,4);
  const replace=new Map(old.map((r,i)=>[r,cars[i]]));
  const items=D.items.map(r=>replace.get(r)??r).concat(cars.slice(old.length));
  return {...D,items,bays:D.bays.filter(q=>!D.yihuBend.has(q)),yihuBend:bays,
    yihuDrive:{...D.yihuDrive,paint},yihuLink:{cars}};
}

// Adjust twelve 12 m samples on the hill between the main streets.
// The upper foundation datums of both towers are held fixed.
export function linkGrade(data,{nx,nz,step,H},box){
  if(!data.yihuLink||nx!==392||nz!==314||step!==12||box[0]!==-2350||box[2]!==-1900)return;
  const levels=[23.4,24.28,25.62,28.07,23.4,24.67,26.4,28.13,23.42,24.74,25.88,25.8];
  const first=(728-box[2])/step*nx+(638-box[0])/step,index=i=>first+Math.floor(i/4)*nx+i%4;
  if(levels.reduce((s,_,i)=>Math.imul(s,31)+Math.round(H[index(i)]*1000)|0,0)!==-170410289)return;
  levels.forEach((h,i)=>H[index(i)]=h);
}
