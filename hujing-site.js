// 湖景居. One site is a stair with two mirror-plan flats on each level.
// See docs/hujing-evidence.md for roof group counts and sight lines.
import {sceneBuildings} from './hupan-site.js';

// Street axes in order from 26 to 1, omitting 24, 14 and 4.
// Use the long straight leg of 25 beyond the curve at the roundabout.
// Each terrace is centred between the two streets that serve its halves.
const survey=[
  [652,-97.6,110,115.4,114.6],
  [653,-87.2,147.2,115.5,147],
  [654,-124.2,179.6,115.6,179.4],
  [655,-124.1,212,115.7,211.8],
  [656,-123.9,244.4,115.8,244.2],
  [657,-123.8,276.9,115.9,276.7],
  [16,-123.7,307.9,115.9,309],
  [650,-123.5,343.3,116,343.7],
  [671,-123.4,378.7,116.1,378.5],
  [670,-123.3,412.1,116.2,411.9],
  [669,-123.2,445.6,116.3,445.4],
  [668,-123,479.1,116.4,478.9],
  [667,-122.9,512.6,116.5,512.3],
  [666,-122.8,546,116.5,545.8],
  [665,-122.7,579.5,116.6,579.3],
  [664,-122.5,613,116.7,612.8],
  [663,-122.4,646.4,116.8,646.2],
  [662,-122.3,679.9,116.9,679.7],
  [661,-122.2,713.4,117,713.2],
  [660,-122,746.8,117.1,746.6],
  [659,-121.9,780.3,117.1,780.1],
  [658,117.2,813.6,-121.8,813.8],
  [647,117.3,849.3,-121.6,849.5],
];
export const hujingRoads=survey.map(([i])=>i);
const axes=survey.map(([i,x,z,X,Z])=>{
  const slope=(Z-z)/(X-x),width=i===647?8.5:5.5;
  return {i,slope,z:u=>z+slope*(u-x),offset:width*.5*Math.hypot(1,slope)};
});

// Traced extents on the unregistered overhead mosaic, in metres east.
// The short terrace runs shift abruptly south of 湖景十八街.
function rows(n){
  const east=[[11,55.5,'MM'],[60.5,105,'MM']];
  const small=[-108.5,-56.5,'SSS'],wide=[-52,6,'LL'],end=[-86.5,-57,'L'];
  if(n===1)return [[-46,6,'SSS'],...east];
  if(n===2)return [end,wide,...east];
  if(n===3)return [end,[-23,6,'L'],...east];
  if(n===4||n===5)return [[-91.5,-57,'SS'],wide,...east];
  if(n===6)return [small,[-52,-23,'L'],...east];
  if(n===7)return [small,wide,...east];
  const short=[11,15,19].includes(n);
  return [[-109,-64,'MM'],short?[-59.5,-30.5,'L']:[-59.5,-1.5,'LL'],
    ...([11,19].includes(n)?[]:[[3.5,32.7,'L']]),[37.5,106.3,'SSSS']];
}

export const hujingPoint=(s,u,v)=>[s.x+u,s.z+s.slope*u+s.side*v];

function outline(s){
  const a=s.width/2;
  const side=[[a,0],[a,4.05],[.92*a,4.05],[.92*a,6.9],[.88*a,6.9],
    [.88*a,7.43],[.64*a,7.43],[.64*a,6.9],[.62*a,6.9],[.62*a,8.22],
    [.3*a,8.22],[.3*a,7.06],[1.22,7.06],[1.22,8.22]];
  return [...side,...side.slice().reverse().map(([u,v])=>[-u,v])].map(([u,v])=>hujingPoint(s,u,v));
}

function plan(){
  const sites=[];
  for(let n=1;n<axes.length;n++){
    const north=axes[n-1],south=axes[n],slope=(north.slope+south.slope)/2;
    const drift=2.1+Math.max(0,n-8)/7;
    for(const [a,b,code] of rows(n))for(const side of [-1,1]){
      const face=side<0?north:south;
      const width=(b-a)/code.length;
      for(let i=0;i<code.length;i++){
        const x=a+drift+(i+.5)*width,z=(north.z(x)+south.z(x))/2+side*1.75;
        const kerb=u=>side*(face.z(x+u)-z-slope*u)-face.offset;
        const index=sites.length;
        const s={n,side,width,slope,x,z,index,type:code[i],first:i===0,last:i===code.length-1,
          road:face.i,kerb,seed:62519+index*137};
        sites.push({...s,p:outline(s)});
      }
    }
  }
  return sites;
}
export const hujingSites=plan();

// Separate small square roofs between the northern avenue and 26th Street.
// Their height and function cannot be read reliably from the aerial.
export const hujingNorth=[-27.1,-12.3,2.3,22.6,38,53.1,72.9,87.5,103.2].map((x,i)=>{
  const z=102.3+.005*x;
  const p=[[-5.1,-4.35],[5.1,-4.35],[5.1,4.35],[-5.1,4.35]].map(([u,v])=>[x+u,z+v]);
  return {x,z,index:i,p};
});

export function fitHujing(sites,ground){
  const fitted=sites.map(s=>{
    const levels=[];
    for(let i=0;i<=6;i++)for(const v of [0,4,8.22])
      levels.push(ground(...hujingPoint(s,s.width*(i/6-.5),v)));
    return {...s,base:Math.max(...levels)+.18,foundation:Math.min(...levels)-.31};
  });
  for(const [i,s] of fitted.entries()){
    s.westBase=s.first?null:fitted[i-1].base;
    s.eastBase=s.last?null:fitted[i+1].base;
  }
  return fitted;
}

const signature=nums=>nums.reduce((s,n)=>Math.imul(s,31)+n|0,0);
export function hujingModel(data,ground){
  if(data.hujing||data.zones?.[8]?.[0]!=='祈福新邨湖景居')return data;
  const prior=data.buildings.slice(1913,2899);
  if(prior.length!==986||!prior.every(([k,h,use,name,p,r])=>
    k===0&&(h===4||h===5)&&use===1&&!name&&r===2&&(p.length===16||p.length===8))||
    signature(prior.flatMap(b=>b[4]))!==384713454||
    signature(data.yards?.slice(0,948).flat()??[])!==-91138445||
    hujingStreetsChanged(data))return data;
  const sites=fitHujing(hujingSites,ground),removed=new Set(prior);
  // Preserve source indices and random seeds for all other districts.
  const buildings=sceneBuildings(data).filter(b=>!removed.has(b));
  for(const s of sites)buildings.push([0,4,1,'',s.p.flat().map(v=>10*v),0]);
  for(const s of hujingNorth)buildings.push([0,3,1,'',s.p.flat().map(v=>10*v),2]);
  return {...data,...medianOpening(data),hujing:{sites,removed,buildings}};
}
// On 祈福大道 the angled rows stop either side of the drive. Retain the
// original cars in spare stalls on the same 2.9 m pitch, including the
// single diagonal car whose painted bay extended onto the outbound lane.
function medianOpening({items,bays,roads}){
  if(!items||!bays||roads[21]?.[5].join()!=='-1230,4782,-2335,4786'||
    roads[619]?.[5].join()!=='-2335,4888,-1230,4883')return;
  const moved=new Map(),row=new Map();
  for(const t of items)if(t[2]===4&&t[0]>=-1449&&t[0]<=-1349&&t[1]>=4284&&t[1]<=5299)
    row.set(t[0]*10000+t[1],t);
  for(const [x,z,X,Z] of [
    [-1349,4748,-1349,4284],[-1349,4806,-1349,4690],
    [-1349,4835,-1349,5212],[-1349,4864,-1349,5299],
    [-1449,4748,-1449,5009],[-1449,4806,-1449,5038],[-1449,4922,-1449,5154],
    [-1410,4854,-1449,4313]
  ]){
    const car=row.get(x*10000+z);
    if(!car||row.has(X*10000+Z))return;
    moved.set(car,[X,Z,4,X===-1449?116:-115]);
  }
  return {items:items.map(t=>moved.get(t)??t),bays:bays.filter(([x,z])=>x!==-1410||z!==4854)};
}
function hujingStreetsChanged(data){
  return hujingRoads.some(i=>data.roads?.[i]?.[1]!== (i===647?8.5:5.5))||
    signature(hujingRoads.flatMap(i=>data.roads[i][5]))!==-2121735090;
}
