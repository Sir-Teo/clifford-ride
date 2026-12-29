import {checkpointTree,fitsCheckpoint} from './horizon-checkpoint.js';
import {rampWalkLift} from './horizon-ramp-walk.js';
import {flagClear,flagLift} from './horizon-flagstone-plan.js';
// Inside Tianhu, each shoulder follows 祈福天湖一街 with positive
// offsets towards the outer kerb. See docs/horizon-parking.md.
import {breakStart,breakEnd,westCourtClear} from './horizon-drive.js';
import {circleClear,circleLift} from './horizon-roundel.js';
import {northFit,northPlaces,north,northStation,northFloor,pathBank,passageFloor,spurs} from './horizon-north.js';
import {verge,vergeStation,pergolaFit,pergolaLift} from './horizon-pergola-plan.js';
import {fernLift,fernTree} from './horizon-fern-plan.js';
import {threeLift,threeTrunk} from './horizon-three-plan.js';
import {shadeClear,shadeCut,shadeLift,shadeTree} from './horizon-shade-plan.js';
import {limeCut,limeLift,limeClear,limeTree} from './horizon-lime-plan.js';
import {fiveCut,fiveLift} from './horizon-five-plan.js';
import {brickLift} from './horizon-brick.js';
import {courtLift} from './horizon-meeting.js';
import {exitFit,exitClear,exitTree,exitLift,exitCut} from './horizon-south-drive.js';
import {eightBay,eightCut,eightLift,eightTree,eightClear} from './horizon-eight-path.js';
import {hallCut,hallLift,hallKerbs} from './horizon-east-verge.js';
import {east,eastPlaces,eastStation,eastTree,clearedStation} from './horizon-east-bays.js';
import {kerbFrame} from './kerb-frame.js';

import {axis,frame,parkPoint,parkStation,parallelRows,shoulderFloor} from './horizon-shoulder.js';
export {parkPoint,parkStation,parallelRows,southCuts} from './horizon-shoulder.js';

const black=[.017,.022,.027],slate=[.079,.101,.142],wine=[.346,.033,.041];
const silver=[.484,.526,.557],white=[.822,.838,.854];
// Station 301.11 uses the two-tone hatch paint in assets.js.
const places=[
  [238.52,black,0],[244.63,wine,3],
  [258.33,wine,0],[263.89,silver,2],[269.24,white,4],
  [278.15,[.195,.198,.231],0],[283.96,black,0],[289.82,slate,0],
  [295.57,silver,0],[301.11,[.92,.618,.012],4],[306.86,black,1],[313.96,black,1]
];

// Kerb openings for the three halls and eight smaller paths. Stations
// come from the near edge of each paving strip in horizon-south.js.
export const parkGaps=[[260.918,262.764],[266.885,274.369],[278.505,280.342],
  [288.618,290.369],[299.079,300.932],[304.957,312.41],[316.424,318.22],
  [326.611,328.383],[337.241,339.125],[343.356,350.953],[355.159,357.062]];

// The southbound run starts after the entrance bend and finishes before
// the driveway to the parking court. See docs/horizon-fence.md.
const westRoute=[[1241.4,233.1],[1241.9,238.5],[1249.5,258.7],[1253.8,274.3],
  [1256.7,290.2],[1258.1,306.3],[1258,322.5],[1256.5,338.6],[1254.2,350],
  [1254.3,361.6],[1256.8,372.9],[1261.5,383.5]];
const westFrame=kerbFrame(westRoute,-69.17744766243432);
export const westPoint=(s,t)=>westFrame.point(s,-t);
export function westStation(x,z){
  if(x<1235||x>1266||z<235||z>384)return;
  const p=westFrame.station(x,z,-6.1,5);
  if(p)return [p[0],-p[1]];
}

const charcoal=[.071,.077,.088],blue=[.036,.063,.112],gold=[.896,.624,.018];
export const westRows=[
  [76.05,81.89,[76.05,81.89]],
  [83.56,157.03,[83.56,89.12,94.66,100.31,105.92,111.78,117.37,123,128.72,134.41,140.02,145.71,151.38,157.03]],
  [157.03,175.53,[163.05,169.45]],
  [175.53,217.47,[175.53,181.27,186.67,191.95,196.74,201.03,206.65,212.11,217.47]]
];
// Leave both ends of the silver saloon free to swing out. The two
// blue bin pairs sit beside the lamps beyond the continuous apron.
const westPlaces=[
  [79.01,silver,0],[86.34,black,1],[91.88,silver,0],[97.46,white,0],
  [103.12,charcoal,0],[108.85,gold,4],[114.56,black,1,3.79],[120.17,blue,0],
  [125.85,white,1],[131.56,silver,0],[137.18,[.225,.237,.241],0],[142.87,white,2],
  [154.16,black,0],[159.69,black,1,3.79],[166.22,silver,0],[172.92,charcoal,0,3.79],
  [178.65,silver,1],[183.98,silver,2],[189.28,black,3],
  [203.84,blue,0],[209.37,white,0],[214.77,[.461,.428,.354],0]
];
export const westGaps=[[110.86,118.39],[122.31,124.44],[140.46,148.12],[176.76,184.34]];
const south={frame,point:parkPoint,rows:parallelRows,gaps:parkGaps,walkStart:259.36,walkEnd:357.36};
const west={frame:westFrame,point:westPoint,rows:westRows,gaps:westGaps,walkStart:80.27,walkEnd:207.21};
const profile=s=>s<222?west:s>=536.37?north:s>400?east:south;
const parkingStation=(x,z)=>z<330&&x>1324?northStation(x,z):z<385?westStation(x,z):parkStation(x,z);
function station(x,z){
  const q=vergeStation(x,z);
  if(q)return [q[0],-q[1]];
  return eastStation(x,z)||parkingStation(x,z);
}

export function parkLift(x,z,ground){
  const hall=hallLift(x,z)||eightLift(x,z)||exitLift(x,z)||courtLift(x,z)||brickLift(x,z)||fiveLift(x,z)||limeLift(x,z)||shadeLift(x,z,ground)||threeLift(x,z)||fernLift(x,z)||flagLift(x,z,ground)||rampWalkLift(x,z);
  if(hall)return hall;
  if(ground&&x>1455&&x<1483&&z>335&&z<367){
    const h=pergolaLift(x,z,ground);
    if(h)return h;
  }
  const p=station(x,z);
  if(!p)return 0;
  const [s,t]=p,{rows,gaps,walkStart,walkEnd,inner=-3.586}=profile(s);
  if(ground&&s>500&&t<0){
    const y=passageFloor(s,-t,ground);
    if(y!=null)return y-ground(x,z);
    const q=circleLift(x,z,s,-t,ground);
    if(q)return q;
  }
  if(gaps&&t<=-2.256&&t>=inner&&s>=walkStart&&s<=walkEnd){
    if(s>=breakStart&&s<=breakEnd)return 0;
    if(gaps.some(([a,b])=>s>=a&&s<=b)){
      if(t>=-2.563)return .067+.071*(2.563+t)/.307;
      if(gaps===westGaps&&s>=westGaps[1][0]&&s<=westGaps[1][1])
        return t>=-2.982?.067+.11*(-t-2.563)/.419:.177+.014*(-t-2.982)/.604;
      return gaps===verge.gaps?.067+.124*(-t-2.563)/.815:0;
    }
    return t>=-2.474?.211:.191;
  }
  if(t>=2.265&&t<5.094&&rows.some(([a,b])=>s>=a&&s<=b))return .139;
  return 0;
}
export function parkCut(x,z,i){
  if(i!==241)return false;
  if(hallCut(x,z)||eightCut(x,z)||exitCut(x,z)||fiveCut(x,z)||limeCut(x,z)||shadeCut(x,z))return true;
  const p=station(x,z);
  if(!p)return false;
  const [s,t]=p,{rows,walkStart,walkEnd}=profile(s);
  if(t<0)return walkStart!=null&&t>=-2.75&&s>=walkStart-.22&&s<=walkEnd+.18;
  return t>1.96&&t<2.75&&rows.some(([a,b])=>s>=a&&s<=b);
}
export function parkClears({x,z,k}){
  // The northern island has a white sign on the hedge. A generated
  // lamp at the kerb would bisect the narrow inner walk on the 687 side.
  if(k===3&&x===1308.9&&z===180.6)return true;
  if(k>2)return false;
  if(rampWalkLift(x,z)||flagClear(x,z)||fernLift(x,z)||threeLift(x,z)||limeClear(x,z)||shadeClear(x,z)||
    westCourtClear(x,z)||eightClear(x,z)||exitClear(x,z))return true;
  // The walk opposite the eastern bays is cleared by onShoreWalk.
  if(clearedStation(x,z)!=null)return true;
  const p=parkingStation(x,z);
  if(!p)return false;
  const [s,t]=p,{rows,walkStart,walkEnd}=profile(s);
  if(s>500&&(pathBank(s,-t)||circleClear(s,-t)))return true;
  if(t<0)return walkStart!=null&&t<=-1.8&&t>=-3.924&&s>=walkStart-.39&&s<=walkEnd+.28;
  return rows.length>0&&t>1.92&&t<5.89&&s>rows[0][0]-.63&&s<rows.at(-1)[1]+.7;
}

export function southParking(D){
  const r=D.roads[241];
  if(!D.shore?.north||D.tianhuPark||r?.[4]!=='祈福天湖一街'||r[1]!==4.6||
    !exitFit(r[5])||!pergolaFit(r[5])||!northFit(r[5])||r[5].slice(32,48).join()!==axis.flat().map(v=>Math.round(v*10)).join()||
    r[5].slice(10,34).join()!==westRoute.flat().map(v=>Math.round(v*10)).join())return D;
  const paint=new Map();
  function vehicle([s,c,parkModel,t=3.72]){
    const {point}=profile(s);
    const [x,z]=point(s,t),[u,v]=point(s+2.3,t),[a,b]=point(s-2.3,t);
    const yaw=Math.atan2(u-a,v-b);
    const row=[Math.round(10*x),Math.round(10*z),4,Math.round(yaw*100)];
    paint.set(row,{parkModel,c});
    return row;
  }
  const cars=places.map(vehicle),westCars=westPlaces.map(vehicle),northCars=northPlaces.map(vehicle);
  const eastCars=eastPlaces.map(vehicle),items=[];
  const gardenCar=vehicle([404.823,silver,0,-3.788]);
  const checkpoint=fitsCheckpoint(D);
  for(const row of D.items){
    const [x,z,k]=row;
    const moved=checkpoint&&checkpointTree(row);
    if(moved){items.push(moved);continue}
    const trunk=k===2&&threeTrunk(x,z)||k<=2&&(fernTree(row)||limeTree(x,z)||shadeTree(row))||k<=1&&(eastTree(x/10,z/10)||eightTree(x,z)||exitTree(x,z));
    if(trunk){items.push(trunk);continue}
    // Move this trunk to the grass beside the short walk at 11座.
    // Keep the row so subsequent parked-car seeds do not change.
    if(k===0&&x===14399&&z===2990)items.push([14376,2981,k,row[3]]);
    else if(k>1||!parkClears({x:x/10,z:z/10,k}))items.push(row);
  }
  items.push(...cars,...westCars,...northCars,...eastCars,gardenCar);
  return {...D,items,tianhuPark:{cars,westCars,northCars,eastCars,gardenCar,paint}};
}

export function parkSurface(W){
  strips(W,south);
  strips(W,west);
  strips(W,north);
  strips(W,east);
  hallKerbs(W);
  eightBay(W);
}
function strips({ground,buf},{frame,rows,gaps,walkStart,walkEnd,inner=-3.586}){
  const parkPoint=(s,t)=>frame.point(s,-t);
  const pt=(s,t,h)=>{
    const [x,z]=parkPoint(s,t);
    const y=frame===north.frame&&t>0?northFloor(ground,s,t):
      frame===south.frame&&t>0&&s>=255.51?shoulderFloor(ground,s,t):ground(x,z);
    return [x,y+h,z];
  };
  // Break the mesh at each bend, sharing the same mitre on both sides.
  function ribbon(a,b,t,T,h,H,m,c){
    const joins=frame.spans.filter(v=>v.s>a+.001&&v.s<b-.001).map(v=>v.s);
    const material=buf(m,...parkPoint((a+b)/2,t));
    for(const stop of [...joins,b]){
      const count=Math.ceil((stop-a)/(m==='pave'?.36:.62));
      const point=(j,f)=>pt(a+(stop-a)*j/count,t+(T-t)*f,h+(H-h)*f);
      for(let i=0;i<count;i++){
        const q=[point(i,0),point(i,1),point(i+1,1),point(i+1,0)];
        const u=(a+(stop-a)*i/count)*.54,U=(a+(stop-a)*(i+1)/count)*.54;
        material.quad(...q,[0,1,0],[[u,t*.54],[u,T*.54],[U,T*.54],[U,t*.54]],c);
      }
      a=stop;
    }
  }
  const edge=(a,b,t,h)=>{
    const n=Math.ceil((b-a)/.78);
    const B=buf('plain',...parkPoint(a,t));
    for(let j=0;j<n;j++){
      const s=a+(b-a)*j/n,S=a+(b-a)*(j+1)/n,q=pt(s,t,h),Q=pt(S,t,h);
      const L=Math.hypot(Q[0]-q[0],Q[2]-q[2]),sign=t<0?-1:1;
      B.quad(pt(s,t,-.054),q,Q,pt(S,t,-.054),[sign*(Q[2]-q[2])/L,0,sign*(q[0]-Q[0])/L],
        [[0,0],[0,.16],[L,.16],[L,0]],[.302,.282,.249]);
    }
  };
  const rim=[.532,.501,.447],stall=[.745,.721,.66];
  for(const [a,b,cuts] of rows){
    const cols=[2.265,2.934,3.665,4.398,5.094];
    for(let i=1;i<cols.length;i++)
      ribbon(a,b,cols[i-1],cols[i],.139,.139,'lane',[.421,.414,.412]);
    ribbon(a,b,5.094,5.238,.212,.212,'plain',rim);
    edge(a,b,5.091,.213);
    edge(a,b,5.238,.213);
    for(const d of cuts){
      const s=Math.max(a+.05,Math.min(d,b-.05));
      for(let i=1;i<cols.length;i++)ribbon(s-.042,s+.042,Math.max(2.42,cols[i-1]),
        Math.min(5.015,cols[i]),.157,.157,'plain',stall);
    }
  }
  function walk(a,b){
    if(a<breakStart&&b>breakEnd){
      walk(a,breakStart);
      walk(breakEnd,b);
      return;
    }
    const m=frame===north.frame||frame===verge.frame?'pave':'lane';
    ribbon(a,b,inner,-3.022,.191,.191,m,m==='pave'?[.319,.373,.442]:[.505,.412,.344]);
    ribbon(a,b,-3.022,-2.474,.191,.191,m,m==='pave'?[.339,.405,.466]:[.543,.459,.379]);
    ribbon(a,b,-2.474,-2.256,.211,.211,'plain',rim);
    edge(a,b,-2.256,.211);
    edge(a,b,inner,.191);
  }
  // Short transverse joints in the concrete beside the blue bins and
  // between the SUV and saloon. Only the exposed stretches are drawn.
  if(frame===westFrame){
    for(const centre of [157.03,163.05,175.53])for(const off of [-.82,-.41,.41,.82]){
      const d=centre+off;
      ribbon(d-.014,d+.014,3.99,5.075,.148,.148,'plain',[.141,.128,.115]);
    }
  }
  if(!gaps)return;
  let s=walkStart;
  for(const [a,b] of gaps){
    walk(s,a);
    if(frame!==north.frame||!spurs.some(s=>Math.abs(s-(a+b)/2)<.1))
      ribbon(a,b,-2.563,-2.256,.067,.138,'plain',[.337,.351,.36]);
    // Fill the taper left by the oblique grey steps at 1座.
    if(gaps===westGaps&&a===westGaps[1][0]){
      ribbon(a,b,-3.586,-2.982,.191,.177,'plain',[.376,.339,.302]);
      ribbon(a,b,-2.982,-2.563,.177,.067,'plain',[.376,.339,.302]);
    }
    s=b;
  }
  walk(s,walkEnd);
}
