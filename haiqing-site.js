// 海晴居. Local roof centres estimated from the aerial mosaic described
// in docs/haiqing-evidence.md. The row letters are internal survey labels.
import {palmCar} from './haiqing-palm-plan.js';
import {gardenPlants} from './haiqing-north.js';
import {gardenPoint} from './kangyi-site.js';
import {sceneBuildings} from './hupan-site.js';

// Row, slope along X, sign of the recessed entrance, sizes, centres.
// The aerial has a slight view of the south walls. We register the
// fountain first, then allow another twenty pixels for this parallax.
const rows=[
 ['A',-.006, 1,'SSSSSS',[206,224],[285,223],[365,223],[444,223],[524,223],[603,222]],
 ['A',-.012, 1,'W',[721,251]],
 ['A',-.008, 1,'LMSSSS',[1129,252],[1242,238],[1333,225],[1412,225],[1492,225],[1573,226]],
 ['B',-.013,-1,'MMLM',[201,385],[295,382],[402,380],[507,379]],
 ['B',-.008, 1,'SM',[693,415],[782,420]],
 ['B',-.006, 1,'MS',[1062,420],[1150,415]],
 ['B',-.010,-1,'MWS',[1315,384],[1413,378],[1503,378]],
 ['C',-.018,-1,'SLLM',[215,547],[313,543],[432,541],[538,539]],
 ['C',-.012,-1,'SL',[694,563],[792,565]],
 ['C',-.008, 1,'L',[951,565]],
 ['C',-.012,-1,'WS',[1060,565],[1150,563]],
 ['C',-.006, 1,'SMMS',[1303,531],[1390,531],[1486,530],[1574,529]],
 ['D',-.010,-1,'MMMM',[254,699],[348,696],[443,695],[538,695]],
 ['D',-.004,-1,'MLLWS',[703,715],[810,715],[951,715],[1060,714],[1151,715]],
 ['D',-.005,-1,'WLM',[1349,694],[1459,690],[1567,690]],
 ['E',-.014,-1,'WWW',[298,854],[398,852],[498,851]],
 ['E',-.008, 1,'SML',[696,869],[784,869],[891,866]],
 ['E',-.003, 1,'LS',[1052,869],[1151,872]],
 ['E',-.009, 1,'SMMS',[1305,850],[1392,850],[1488,850],[1576,850]],
 ['F',-.017,-1,'MLW',[346,1019],[453,1013],[560,1011]],
 ['F',-.006,-1,'SMMMMS',[650,1016],[738,1014],[849,1014],[944,1014],[1040,1014],[1127,1017]],
 ['F',-.007,-1,'SLMS',[1284,1008],[1381,1001],[1486,1007],[1577,1011]],
]
const sizes={S:[17.6,13.8],M:[22,16.1],W:[23.3,17.6],L:[28.1,18.4]};
// Small metre offsets on the kerbside, preserving all existing game roads.
const snap={A603:[-2,0],B201:[3,0],B295:[.8,0],C215:[1.7,0],C951:[0,2],
 E298:[1,0],E1052:[0,-.6],F346:[1,0],F944:[0,-.6],F1040:[0,-.9],F1127:[0,-.7],F1577:[-.85,0]};
export const haiqingSites=[];
for(const [row,slope,dir,types,...points] of rows){
  const fz=dir/Math.hypot(1,slope),fx=-slope*fz;
  for(const [j,[u,v]] of points.entries()){
    const type=types[j],[width,depth]=sizes[type];
    const [dx,dz]=snap[row+u]||[0,0];
    const x=-955.79+.274918*(u-14)+dx,z=53.63+.27351*(v+23)+dz;
    const index=haiqingSites.length,half=width*.13;
    const s={row,dir,type,x,z,fx,fz,width,depth,half,index,seed:7861+index*713};
    const a=width/2,b=depth/2,h=half;
    // Utility wells on both ends, a sheltered entrance and a shallower
    // loggia opposite. Reuse this exact outline for walls and the chart.
    s.outline=[[-a,-b],[-a,-1.9],[2.1-a,-1.9],[2.1-a,1.9],[-a,1.9],
      [-a,b],[-h,b],[-h,b-2.92],[h,b-2.92],[h,b],[a,b],[a,1.9],
      [a-2.1,1.9],[a-2.1,-1.9],[a,-1.9],[a,-b],[h,-b],[h,1.68-b],[-h,1.68-b],[-h,-b]];
    s.p=s.outline.map(([u,v])=>gardenPoint(s,u,v));
    haiqingSites.push(s);
  }
}

// Intersect the centreline of the entry walk with the facing kerb.
// Use the actual road width, including the narrow pedestrian lane west
// of the south drive. A road running alongside the wing isn't an approach.
export function approach(s,roads){
  const project=(x,z)=>[(x/10-s.x)*s.fz-(z/10-s.z)*s.fx,(x/10-s.x)*s.fx+(z/10-s.z)*s.fz];
  let reach=Infinity,lane;
  for(let i=454;i<=478;i++){
    const [c,w,,,,p]=roads[i];
    for(let j=2;j<p.length;j+=2){
      const [u,v]=project(p[j-2],p[j-1]),[U,V]=project(p[j],p[j+1]);
      if(u*U>0||Math.abs(U-u)<.001)continue;
      const slope=(V-v)/(U-u),edge=v-u*slope-w*.5*Math.hypot(1,slope);
      if(edge>s.depth/2&&edge<reach){reach=edge;lane={i,c,slope}}
    }
  }
  return lane?{...s,reach,lane}:null;
}

export function fitHaiqing(s,ground){
  const y=s.p.map(p=>ground(...p));
  // The public side can be considerably higher or lower than the
  // garden. Keep the first occupied floor clear of the uphill corner.
  const base=Math.max(...y)+.21;
  return {...s,base,foundation:Math.min(...y)-base-.35};
}

export function haiqingModel(data){
  if(data.haiqing||data.zones?.[3]?.[0]!=='海晴居'||!data.roads?.[478])return data;
  const start=5373,old=data.buildings.slice(start,5430);
  // Reject a different export rather than delete unrelated buildings.
  if(old.length!==57||!old.every(([st,n,es,name,p,h])=>
    st===1&&n===6&&es===1&&!name&&h===2&&p.length===32))return data;
  if(old.flatMap(b=>b[4]).reduce((s,n)=>Math.imul(s,31)+n|0,0)!==1300141654)return data;
  const sites=haiqingSites.map(s=>approach(s,data.roads));
  if(sites.some(s=>!s||s.reach>s.depth/2+25||Math.abs(s.lane.slope)>.9))return data;
  const buildings=sceneBuildings(data).slice();
  sites.forEach((s,i)=>{
    buildings[i<old.length?start+i:buildings.length]=[1,6,1,'',s.p.flat().map(n=>n*10),2];
  });
  return {...data,items:gardenPlants(data.items),haiqing:{sites,buildings,removed:new Set(old)}};
}

// The earlier planting and kerbside parking followed the old outlines.
// Retain mature trees with room for their crowns, and keep the complete
// walk clear of hedges and car bodies, including the downhill flights.
export function haiqingBlocked({x,z,k,s}){
  if(x<-930||x>-500||z<87||z>359)return false;
  if(k===4&&palmCar(x,z))return false;
  // The lone car without a bay obscures the Watermark fan.
  if(k===4&&Math.abs(x+722.9)<.08&&Math.abs(z-93.2)<.08)return true;
  if(Math.hypot(x+706,z-148.3)<20||
    (x>-766&&x<-515&&z>96&&z<(x<-640?133:111))||
    (x>-732&&x<-684&&z>=159&&z<=192))return true;
  const margin=k===0?Math.min(6.25*s,5.5):k===1?3.11*s:k===2?s*.85:k===4?2.93:.39;
  for(const site of haiqingSites){
    const dx=x-site.x,dz=z-site.z;
    if(Math.abs(dx)>21||Math.abs(dz)>32)continue;
    const u=Math.abs(dx*site.fz-dz*site.fx),v=dx*site.fx+dz*site.fz;
    const b=site.depth/2;
    if(u<site.width/2+margin+.3&&Math.abs(v)<b+margin+.67)return true;
    if(u<1.42+(k===4?margin:k===2?margin:.27)&&v>0&&v<b+24)return true;
  }
  return false;
}

// A ring of radial parking is visible around the island. The number of
// occupied spaces and the individual car models are illustrative.
export function haiqingCars(){
  return Array.from({length:19},(_,i)=>{
    const a=(i+.5)*2*Math.PI/19;
    return {x:-706+9.99*Math.sin(a),z:148.3+9.99*Math.cos(a),
      k:4,parkModel:[4,2,0,1,7][i%5],s:a+(i%3?Math.PI:0)};
  }).filter((_,i)=>i!==16&&i!==17);
}

export const haiqingDrive=458;
export const haiqingSpeed=2.58;
export function haiqingView(metres,remaining=Infinity){
  // Finish the last glance before the fountain. The centre of the
  // island is a little to the left of the final westbound segment.
  const glance=Math.sin(metres*.049),q=Math.max(0,Math.min(1,remaining/24));
  const side=q*q*(3-2*q);
  return {pan:.13+side*(glance*.65-.13),tilt:.131+side*(.08+.1*glance*glance)};
}
