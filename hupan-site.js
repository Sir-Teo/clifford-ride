// 湖畔豪庭. North to south runs [houses, north limit, south limit], in
// local metres. Breaks follow the aerial with space for the surveyed paths.
// These are plot estimates, not parcel or street numbers. See docs/hupan.md.
const west=[[8,352.8,437.6],[8,445.3,521.3],[8,525.5,605.5],
  [8,609.9,691.1],[8,700.6,776.6],[6,780.6,838.8]];
const east=[[6,355.4,439.4],[4,445.4,522.2],[4,526.4,607.2],
  [6,611.6,692.6],[6,700.7,776.3],[6,780.7,855.7]];
export const laneX=z=>164.2+.4*(z-349.1)/521;

// Visible basins. Dashes indicate a garden, canopy or uncertain water.
// Letters describe the long axis or a distinctive pool outline.
const waterW=['---xxx-x','xx-x-xxx','----xx--','-xx-x--x','-x--x-x-','-x-xxx'];
const waterE=['xx-x-x','-xoz','zozz','xx-xzx','x-ol-x','-xx-x-'];
function poolAt({front,x,z,depth,pitch,group,j}){
  const w=front>0,type=(w?waterW:waterE)[group][j];
  if(type==='-')return null;
  // South of path 716 the blue basin leaves room for a roof on its
  // north bank. The next basin sweeps north towards the outer wall.
  if(!w&&group===1&&j===1){
    const a=201.1,c=z-.35,b=218.65,d=z+6.35;
    return {type,p:[[a,c],[b,c],[b,d],[a,d]],bounds:[a,c,b,d]};
  }
  if(!w&&group===1&&j===2){
    const p=[[201.2,-1.54],[204.25,-1.62],[204.25,-3.37],[206.6,-3.47],
      [209,-4.15],[212.1,-5.38],[214.2,-5.97],[216.5,-6.26],[218.6,-6.3],
      [218.6,-1],[216,-.83],[213.5,-.38],[210.5,.64],[207.8,1.69],
      [205.8,2.21],[203.4,2.44],[201.2,2.46]].map(([x,v])=>[x,z+v]);
    return {type,p,bounds:[201.2,z-6.3,218.6,z+2.46]};
  }
  // The next curved basin narrows between two lobes.
  // The path north of it and the tree belt east of it constrain the fit.
  if(!w&&group===2&&j===1){
    const half=[[203.8,0],[204.05,1.49],[204.86,2.76],[206.28,3.54],
      [207.96,3.72],[209.72,3.29],[211.2,2.97],[212.67,3.23],
      [214.24,3.58],[216.08,3.29],[217.49,2.65],[218.38,1.48],[218.65,0]];
    const p=half.map(([x,v])=>[x,z-v]);
    for(const [x,v] of half.slice(1,-1).reverse())p.push([x,z+v]);
    return {type,p,bounds:[203.8,z-3.72,218.65,z+3.72]};
  }
  const rear=x-front*depth/2;
  const a=w?127.15:rear+(type==='z'?8:4.35),b=w?rear-6.78:type==='z'?a+5.4:218.65;
  const width=type==='z'?pitch-4:type==='o'?pitch*.62:type==='l'?pitch-3:w?5.6:5;
  const center=z+(type==='x'?(w?.68:-pitch/2+4.16):0);
  const c=center-width/2,d=center+width/2;
  let p=[[a,c],[b,c],[b,d],[a,d]];
  if(type==='l')p=[[a,c],[b,c],[b,d],[b-4,d],[b-4,c+4],[a,c+4]];
  if(type==='o')p=Array.from({length:18},(_,i)=>{
    const t=i*Math.PI/9;
    return [(a+b)/2+(b-a)/2*Math.cos(t),center+width/2*Math.sin(t)];
  });
  return {type,p,bounds:[a,c,b,d]};
}
function row(groups,f){
  let index=0;
  return groups.flatMap(([count,north,south],group)=>{
    const pitch=(south-north)/count;
    return Array.from({length:count},(_,j)=>{
      const z=north+pitch*(j+.5),w=f>0;
      const width=w?Math.min(9.25,pitch-.61):Math.min(pitch-.77,count===4?17.55:12.6);
      const depth=w?17.6:25.2,x=laneX(z)-f*((w?5.86:7.25)+depth/2);
      const front=x+f*(depth/2+(w?0:.82)),back=x-f*(depth/2+(w?0:1.8));
      const l=z-width/2,r=z+width/2;
      const p=[[front,l],[front,r],[back,r],[back,l]];
      if(!w)p.reverse();
      const site={x,z,p,front:f,width,depth,levels:3,pitch,index,group,j,start:j===0,end:j===count-1,
        seed:(w?22800:22900)+index++};
      site.pool=poolAt(site);
      return site;
    });
  });
}
export const hupanSites=[...row(west,1),...row(east,-1)];
export const hupanPools=hupanSites.flatMap(s=>s.pool?[s.pool]:[]);

export function fitHupan(site,ground){
  const {front:f,pitch,x,z,depth}=site;
  const facade=x+f*depth/2,back=x-f*depth/2,outer=f>0?125.4:222;
  const apron=laneX(z)-f*2.93;
  function heights(from,to){
    const levels=[];
    for(let i=0;i<=6;i++)for(let k=-2;k<=2;k++)
      levels.push(ground(from+(to-from)*i/6,z+pitch*k/4));
    return {low:Math.min(...levels),high:Math.max(...levels)};
  }
  const street=heights(facade,apron),house=heights(facade,back),garden=heights(back,outer);
  const base=Math.max(house.high+.25,garden.high+(f>0?.37:.28),street.high+(f>0?.57:.48));
  const slab=Math.max(garden.high+.23,base-(f>0?.85:2.7));
  // The street drops faster than the west gardens on the southern rise.
  // Keep garage sills near road level and climb separately to the porch.
  const garageY=f>0?Math.min(0,ground(facade,z)+.42-base):0;
  return {...site,outer,back,facade,apron,base,garageY,deck:slab-base,foundation:
    Math.min(street.low,house.low,garden.low)-.22-base};
}

// Keep the export intact and preserve unrelated records and their random
// seeds. Skip the overlay when the underlying subdivision is revised.
export function hupanModel(data){
  if(data.hupan||data.zones?.[15]?.[0]!=='湖畔豪庭')return data;
  const westShape=[1595,0,1595,92,1435,92,1435,0];
  const eastShape=[2010,0,1710,0,1710,136,2010,136,2010,90,2070,90,2070,20,2010,20];
  const old=[];
  data.buildings.forEach(([style,levels,,name,p],i)=>{
    if(style!==0||levels!==3||name||p[1]<3520||p[1]>8369)return;
    const shape=p[0]===1595?westShape:eastShape;
    if(p.length===shape.length&&shape.every((v,j)=>p[j]===v+(j%2?p[1]:0)))old.push(i);
  });
  const oldPool=([x,z,X,Z])=>x===209&&X===221&&z>=355&&Z<=825&&Math.abs(Z-z-5)<.001;
  if(old.length!==77||data.pools.filter(oldPool).length!==22)return data;
  const buildings=data.buildings.slice();
  hupanSites.forEach((s,i)=>{
    const b=[0,3,1,'',s.p.flat().map(v=>v*10),0];
    buildings[old[i]??buildings.length]=b;
  });
  return {...data,hupan:{buildings,sites:hupanSites,removed:new Set(old.map(i=>data.buildings[i]))},
    pools:data.pools.filter(p=>!oldPool(p))};
}

export function sceneBuildings(data){
  const base=data.equ?.buildings??data.aqu?.buildings??data.bqu?.buildings??data.cqu?.buildings??data.hujing?.buildings??data.shan?.buildings??data.yue?.buildings??data.haiqing?.buildings??data.kangyi?.buildings??data.hupan?.buildings??data.buildings;
  // The shore overlay is valid only on the version it was fitted to.
  const shore=data.shore?.source===base&&base ? data.shore.buildings : base;
  return data.yuxian?.source===shore&&shore ? data.yuxian.buildings : shore;
}
// Planner and terrain must use the same rings even before scene assembly.
export function siteBuildings(data){
  const {fireStation,kangyiInfill,mingjia,hilltop,estatesSchool,cultureClub,west,lakeside,eastCourt,crescent,xiaofeng,lakeStreet,vehicleYard}=data;
  const removed=new Set([mingjia?.old,cultureClub?.old,...(estatesSchool?.old??[]),...(west?.old??[])]);
  const sites=sceneBuildings(data).filter(b=>!removed.has(b));
  if(fireStation)sites.push(fireStation);
  sites.push(...(kangyiInfill??[]),...(data.yuzheng?.plan??[]),...(data.jinfu?.plan??[]));
  for(const site of [mingjia,hilltop,estatesSchool,cultureClub,west,lakeside,eastCourt,crescent,xiaofeng,lakeStreet,vehicleYard])if(site)sites.push(...site.plan);
  return sites;
}
export const oldHupanPlant=({x,z,k})=>k<=2&&hupanStreet(x,z);

export const hupanStreet=(x,z)=>x>125&&x<223&&z>352&&z<856;
export const hupanPass={start:846,end:361,speed:2.95};
// Occasional slow glances from the bike. Keep looking ahead through
// intersections and leave a long pause between sides of the lane.
export function hupanView(distance){
  let pan=0;
  for(const [mid,amount] of [[18,.58],[51,-.6],[113,.52],[182,-.66],
    [256,.51],[291,-.56],[369,-.58],[432,.52]]){
    const u=Math.abs(distance-mid)/15;
    if(u<1)pan=amount*(1+Math.cos(u*Math.PI))/2;
  }
  return {pan,tilt:.041+.185*Math.abs(pan)};
}
