// 福华街 · C区. Each record represents the dwellings sharing one stair.
import {sceneBuildings} from './hupan-site.js';

// Axes between 福荫路 and 福华路 in travel coordinates after junction splits.
// The southernmost street bends by about three centimetres en route.
const survey=[
  [693,413.6,-574.9,600.7,-575.4],
  [694,413.7,-533.1,600.9,-533.7],
  [695,413.9,-492.6,601,-493.2],
  [696,414,-452,601.2,-452.6],
  [697,414.1,-411.5,601.3,-412.1],
  [174,414.3,-370.9,601.5,-371.6],
  [251,414.4,-329.2,601.7,-329.8],
  [703,414.5,-288.4,601.8,-289],
  [259,414.7,-247.6,602,-248.2],
  [261,414.8,-206.8,602.1,-207.4],
  [702,415,-166.1,602.3,-166.7],
  [701,415.1,-125.3,602.4,-125.9],
  [700,415.2,-84.5,602.6,-85.1],
  [699,415.4,-43.7,602.7,-44.3],
  [258,415.5,-2.9,602.9,-3.6],
  [709,415.6,38,603.1,37.4],
  [4,415.8,89,603.2,88.8],
  [684,416,132.4,603.4,131.8],
  [263,416.1,174.4,603.6,173.7],
  [686,416.2,215,603.7,214.5],
  [685,416.4,256.3,603.9,255.8],
  [683,416.5,297.6,604,297.1],
];
export const cquRoads=survey.map(([i])=>i);
const axes=survey.map(([i,x,z,X,Z])=>{
  const slope=(Z-z)/(X-x),width=i===4?10:5.5;
  return {i,slope,z:u=>z+slope*(u-x),offset:width*.5*Math.hypot(1,slope)};
});

export const streetCentre=(i,x)=>axes[i].z(x);

// West, central, east roof groups. Each triple gives the end coordinates
// and the estimated repeat count on one face of the courtyard. A last
// coordinate marks a small gap before the final tiled roof in the east.
const spans=[
  [421.5,462.0,4,466.8,516.4,6,521.7,581.8,6,572.6],
  [421.5,466.4,5,471.0,515.6,5,521.7,592.8,8,582.2],
  [421.9,465.8,5,471.7,516.0,5,522.1,593.2,7,583.1],
  [422.1,466.4,5,470.2,517.3,4,522.1,593.4,8,582.4],
  [422.3,466.2,5,470.2,517.5,4,522.5,593.6,7,583.9],
  [422.0,465.3,5,470.2,530.7,7,535.5,593.7,5],
  [422.1,465.5,5,471.0,529.7,5,535.7,593.9,5],
  [422.3,465.7,5,470.0,530.9,7,536.0,594.0,5],
  [422.4,467.2,3,471.8,530.9,4,535.7,594.2,4],
  [422.5,467.2,3,471.9,531.1,4,535.9,594.3,4],
  [422.7,467.2,3,472.1,531.1,4,536.0,580.7,3],
  [422.8,471.9,4,476.7,527.0,4,531.6,594.7,5],
  [423.0,472.1,4,476.7,527.2,4,531.8,594.7,5],
  [423.1,472.3,4,476.8,527.2,4,532.0,594.9,5],
  [423.2,472.5,4,476.8,527.6,4,532.2,595.1,5],
  [423.4,472.6,4,477.4,527.6,4,532.4,595.3,5],
  [423.5,472.5,4,477.6,528.0,4,532.7,595.5,5],
  [423.7,472.8,4,477.6,528.0,4,532.7,595.5,5],
  [423.8,473.0,4,477.8,528.2,4,532.9,595.5,5],
  [423.9,473.2,4,478.0,528.3,4,532.9,595.9,5],
  [424.1,473.6,4,478.6,528.9,4,533.3,596.1,5],
];
// Outer face of the kerb round the planted verge at the foot of the garden
// walls, 1.3 m out from them on every street except 绿怡南路. The rest of the
// width up to the through lane is road, where the cars stand. See
// docs/cqu-verges.md for the street views.
export const vergeKerb=s=>s.road===4?0:14.12;
export const cquPoint=(s,u,v)=>[s.x+u,s.z+s.slope*u+s.side*v];

function plan(){
  const sites=[];
  for(const [i,row] of spans.entries()){
    const n=i+1,north=axes[i],south=axes[n],slope=(north.slope+south.slope)/2;
    for(let group=0;group<3;group++){
      const [a,b,count]=row.slice(group*3,group*3+3);
      const split=group===2&&row[9],pitched=n===1||!!split;
      const parts=split?[[a,split-1.8,count-1],[split,b,1]]:[[a,b,count]];
      for(const [west,east,k] of parts)for(const side of [-1,1]){
        const face=side<0?north:south,width=(east-west)/k;
        for(let j=0;j<k;j++){
          const index=sites.length,x=west+(j+.5)*width;
          // Wider north verge on 绿怡南路 accommodates perpendicular parking.
          const z=(north.z(x)+south.z(x))/2+side*1.6-(n===16?2:0);
          const kerb=u=>side*(face.z(x+u)-z-slope*u)-face.offset;
          const s={n,group,pitched,side,width,slope,x,z,index,depth:11.4,floors:pitched?2:3,
            first:j===0,last:j===k-1,road:face.i,kerb,seed:24977+index*379};
          const h=width/2;
          s.p=[[-h,0],[h,0],[h,s.depth],[-h,s.depth]].map(([u,v])=>cquPoint(s,u,v));
          sites.push(s);
        }
      }
    }
  }
  return sites;
}
export const cquSites=plan();

// Openings along each row: the passages between blocks, and a short return
// at either end where the road narrows to the mapped mouth. Distances run
// from the row's own street axis.
const flare=3.4;
export const vergeGaps=[];
const edges=new Map();
for(const id of cquRoads)for(const side of [-1,1]){
  const row=cquSites.filter(s=>s.road===id&&s.side===side).sort((a,b)=>a.x-b.x);
  if(!vergeKerb({road:id})||!row.length)continue;
  const a=row[0],b=row.at(-1),x0=a.x-a.width/2,x1=b.x+b.width/2;
  edges.set(id+':'+side,[x0-flare,x1+flare]);
  const add=(s,u,U,t,T)=>vergeGaps.push({s,u,U,t,T,end:t!==T});
  add(a,-a.width/2-flare,-a.width/2,1,0);add(b,b.width/2,b.width/2+flare,0,1);
  for(let i=1;i<row.length;i++){
    const p=row[i-1],q=row[i],U=q.x-q.width/2-p.x;
    if(U-p.width/2>.05)add(p,p.width/2,U,0,0);
  }
}
// Distance from the centre line to that kerb, or nothing on other streets.
export function vergeReach(id,side){
  const s=cquSites.find(s=>s.road===id&&s.side===side);
  return s&&vergeKerb(s)?s.kerb(0)+axes[cquRoads.indexOf(id)].offset-vergeKerb(s):0;
}
// The mapped kerb gives way to the one round the verge.
export function vergeCut(r,x,z){
  const i=cquRoads.indexOf(r.i);
  if(i<0)return false;
  const e=edges.get(r.i+':'+(z<axes[i].z(x)?1:-1));
  return !!e&&x>e[0]&&x<e[1];
}

export function fitCqu(sites,ground){
  const fitted=sites.map(s=>{
    const levels=[];
    for(let i=0;i<=6;i++)for(const v of [0,5.7,s.depth])
      levels.push(ground(...cquPoint(s,s.width*(i/6-.5),v)));
    return {...s,base:Math.max(...levels)+.16,foundation:Math.min(...levels)-.3};
  });
  for(const [i,s] of fitted.entries()){
    s.westBase=s.first?null:fitted[i-1].base;
    s.eastBase=s.last?null:fitted[i+1].base;
  }
  return fitted;
}

const signature=nums=>nums.reduce((s,n)=>Math.imul(s,31)+n|0,0);
export function cquModel(data,ground){
  if(data.cqu||data.zones?.[11]?.[0]!=='祈福新邨C区')return data;
  const prior=data.buildings.slice(3522,4342);
  if(prior.length!==820||!prior.every(([k,h,use,name,p])=>
    k===0&&(h===3||h===4)&&use===1&&!name&&(p.length===16||p.length===8))||
    signature(prior.flatMap(b=>b[4]))!==1591526294||
    signature(data.yards?.slice(1533,2313).flat()??[])!==-1290209623||
    cquRoads.some(i=>data.roads?.[i]?.[1]!== (i===4?10:5.5))||
    signature(cquRoads.flatMap(i=>data.roads[i][5]))!==-685856290)return data;
  const sites=fitCqu(cquSites,ground),removed=new Set(prior);
  const buildings=sceneBuildings(data).filter(b=>!removed.has(b));
  for(const s of sites)buildings.push([0,s.floors,1,'',s.p.flat().map(v=>10*v),s.pitched?2:0]);
  return {...data,cqu:{sites,removed,buildings}};
}

// Leaves gather where the lane meets the kerb round the planting.
export const litterEdge=r=>r.i!==4&&cquRoads.includes(r.i)?4.55:r.w/2;
