// 月明轩. Match the planting to the rotated wings, the two bowed
// façades and the sloping entry walks, rather than to the old blocks.
import {D,rng} from './world.js';
import {seg,spatialHash} from './navigation.js';
import {yuePoint} from './yue-site.js';
import {yueDrives,yueWidths} from './yue-roads.js';
import {yueParkBlocked} from './yue-park.js';
import {westernGardens} from './western-gardens.js';

const cache=new WeakMap();
function line(grid,p,r){
  const m=r+5;
  for(let j=1;j<p.length;j++){
    const a=p[j-1],b=p[j];
    grid.put(Math.min(a[0],b[0])-m,Math.min(a[1],b[1])-m,
      Math.max(a[0],b[0])+m,Math.max(a[1],b[1])+m,{a,b,r});
  }
}
function laneGap(grid,x,z){
  let gap=Infinity;
  for(const {a,b,r} of grid.get(x,z))gap=Math.min(gap,seg(x,z,a,b)[0]-r);
  return gap;
}
function index(sites,area){
  if(cache.has(sites))return cache.get(sites);
  const lots=spatialHash(14),drives=spatialHash(12);
  area.lines.forEach(({p,width})=>line(drives,p,width/2));
  for(const s of sites){
    const end=s.edge?Math.max(s.edge(-1.48),s.edge(1.48),s.reach):s.reach??s.sill+18;
    const d=Math.max(Math.hypot(s.width/2,s.depth/2+5.8),end+1)+11;
    lots.put(s.x-d,s.z-d,s.x+d,s.z+d,{s,end});
  }
  const result={lots,drives};
  cache.set(sites,result);
  return result;
}

// Radius available to a canopy. Stay outside the lanterns and corner
// fences. The quadratic balcony outline is a conservative bound on the
// eight chords. Divide by the largest slope factor to bound normal gap.
function clear(lots,x,z,r){
  for(const {s,end} of lots.get(x,z)){
    const dx=x-s.x,dz=z-s.z,u=Math.abs(dx*s.fz-dz*s.fx),v=dx*s.fx+dz*s.fz;
    const a=s.width/2,b=s.depth/2;
    if(u>a+r+.4)continue;
    const walk=Math.hypot(Math.max(0,u-1.68),Math.max(0,s.sill-v*s.entry,v*s.entry-end-.18));
    const outer=Math.hypot(Math.max(0,u-a-.35),Math.max(0,Math.abs(v)-b-2.25));
    const h=v>0?s.reachFront:s.reachBack;
    const bow=Math.max(u-s.bow-.16,
      (Math.abs(v)-b-h+1.39*Math.min(1,u/s.bow)**2-.15)*.88);
    r=Math.min(r,walk,outer,bow);
    if(r<=0)return 0;
  }
  return r;
}

const radius=(k,s)=>k===0?6.25*s:k===1?3.11*s:k===2?s:k===4?3.4:.46;
const yueming={
  outside:(x,z)=>x< -1060||x> -477||z<442||z>871,
  park:yueParkBlocked,
  lines:yueDrives.map((p,i)=>({p,width:yueWidths[i]}))
};
export function yueBlocked(t,sites,area=yueming){
  const {outside,park}=area;
  const {x,z,k,s=1}=t;
  if(outside(x,z)||!sites?.length)return false;
  if(park(t))return true;
  const {lots,drives}=index(sites,area);
  const r=radius(k,s)+.08;
  // Crowns can shade a road. Keep the trunks off it, including the
  // swept inside of each bend. Public road 20 keeps its own parking.
  return clear(lots,x,z,r)<r||laneGap(drives,x,z)<(k<2?.38*s+.27:r);
}

const greens=[[.86,1.18,.98],[1.14,1.33,.84],[1.41,1.46,.74],
  [.87,1.12,.81],[1.31,1.43,.97],[1.05,1.18,.79]];
const flowers=[[2.86,.64,1.07],[3.18,.86,1.54],[1.95,1.89,.74]];
export function yueGardens(sites,roads,items,area=yueming){
  const {outside,park}=area;
  if(!sites?.length)return [];
  const {lots,drives}=index(sites,area),street=spatialHash(16),taken=spatialHash(8),plants=[];
  for(const r of roads){
    if(r.p.some(([x,z])=>!outside(x,z)))line(street,r.p,r.w/2+(r.s?2.1:0));
  }
  function reserve(x,z,r){
    const d=r+4;
    taken.put(x-d,z-d,x+d,z+d,{x,z,r});
  }
  function keep(x,z,k,s){
    if(!outside(x,z)&&lots.get(x,z).length&&!yueBlocked({x,z,k,s},sites,area))
      reserve(x,z,radius(k,s));
  }
  for(let i=0;i<items.length;i++){
    const row=items[i];
    keep(row[0]/10,row[1]/10,row[2],row[3]/100);
  }
  for(const [X,Z,S] of D?.bays??[])keep(X/10,Z/10,4,S/100);
  for(const [X,Z] of area.bays?.()??[])reserve(X/10,Z/10,3.4);
  function room(x,z,r){
    r=Math.min(clear(lots,x,z,r),laneGap(drives,x,z)-.21,laneGap(street,x,z)-.21);
    for(const p of taken.get(x,z))r=Math.min(r,Math.hypot(x-p.x,z-p.z)-p.r);
    return r-.11;
  }
  // Give palms and shade trees first choice of the sunny corners
  // between successive entrances. Keep a full card-width off walls.
  for(const s of sites){
    const rand=rng(s.seed+416);
    for(const side of [-1,1]){
      let best=0,spot;
      for(let j=0;j<18;j++){
        const u=side*(3.8+rand()*(s.width/2-3.9));
        const v=(rand()<.68?s.entry:-s.entry)*(s.depth/2+4.7+rand()*6.2);
        const [x,z]=yuePoint(s,u,v),gap=room(x,z,4);
        if(gap>best&&!park({x,z,k:1,s:gap/3})){spot={x,z};best=gap}
      }
      if(best<1.58)continue;
      const k=best<2.46||rand()<.27?1:0,r=Math.min(best,k?1.96+rand()*.78:2.9+rand());
      plants.push({...spot,k,s:r/radius(k,1)});
      reserve(spot.x,spot.z,r);
    }
  }

  // A second line of broadleaf trees runs behind the Spring Garden
  // blocks. Reserve the largest gaps first, including room for crowns
  // between the buildings, lanes, existing trees and parking.
  if(area.wooded){
    const gaps=[];
    for(const s of sites){
      const rand=rng(s.seed+361);
      for(let i=0;i<68;i++){
        const u=(rand()-.5)*(s.width+11);
        const v=-s.entry*(s.depth/2+4.6+rand()*10.8);
        const [x,z]=yuePoint(s,u,v),r=room(x,z,4.8);
        if(r>2.65)gaps.push({x,z,r});
      }
    }
    for(const {x,z,r} of gaps.sort((a,b)=>b.r-a.r)){
      const crown=room(x,z,r);
      if(crown<2.65)continue;
      const tree={x,z,k:0,s:crown/radius(0,1)};
      if(park(tree))continue;
      plants.push(tree);
      reserve(x,z,crown);
    }
  }

  for(const s of sites){
    const rand=rng(s.seed+931),pick=a=>a[Math.floor(rand()*a.length)];
    const main=pick(greens),accent=rand()<.46?pick(flowers):pick(greens);
    const bed=(u,v,size)=>{
      const [x,z]=yuePoint(s,u,v),r=room(x,z,size);
      if(r<.51||park({x,z,k:2,s:r})||park({x,z,k:1,s:r/3}))return;
      const c=rand()<.71?main:rand()<.5?accent:pick(greens);
      plants.push({x,z,k:2,s:r,c});
      // Shrub crowns knit into a continuous hedge, with breaks at the
      // existing mature trees, the railings and road crossings.
      reserve(x,z,r*.41);
    };
    for(const side of [-1,1]){
      const reach=s.reach??s.sill+7;
      for(let v=s.sill+1.19;v<reach-.56;v+=1.14+rand()*.29)
        bed(side*(2.78+rand()*.28),v*s.entry,1.16+rand()*.19);
      const h=side>0?s.reachFront:s.reachBack;
      for(let u=-s.bow+.3;u<s.bow;u+=1.16+rand()*.45){
        if(side===s.entry&&Math.abs(u)<3.6)continue;
        const face=Math.max(2.25,h-1.39*(u/s.bow)**2);
        bed(u,side*(s.depth/2+face+1.43+rand()*.24),1.12+rand()*.44);
      }
      for(const end of [-1,1]){
        for(let u=s.bow+.95;u<s.width/2;u+=1.18+rand()*.53)
          bed(end*u,side*(s.depth/2+3.38+rand()*.53),1.14+rand()*.5);
      }
    }
  }
  if(area===yueming&&sites===D?.yue?.sites)plants.push(...westernGardens(D,roads,items,rng));
  return plants;
}
