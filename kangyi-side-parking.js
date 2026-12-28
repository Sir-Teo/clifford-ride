// 康怡径 and 青怡路. Measured station in metres, side of the route,
// and whether the car runs parallel to the kerb. The west half of the
// oval is traced south to north. See docs/kangyi-side-parking.md.
import {at} from './road-surface.js';
import {segmentDistance} from './navigation.js';

const rows=[
  [85,-164469845,-1046048293,[
    [-1,false,259.4,265.4,273.8,282.2,288.8,296.2,302.4,311.2,324,339,352.4,365,379,392.4],
    [1,true,433.6,439.6,445.6]
  ]],
  [253,-477105682,1647216878,[
    [1,true,14.6,20.6],[-1,true,40,47.8,60],
    [-1,false,81.6,85.8,89.4,93,96.6,103.2,125.2,129,132.6,139,143.6,147.8,151.4,
      168.8,174.6,183.8,188.6,196,202.6]
  ]],
  [491,-128309963,95407335,[
    [-1,true,7.6,14,20.4,26.6,32.6,39.4,53.8,67.4,81.2,95.2,109,152.6,158.6,164.6,
      176.8,198.2,212,220.2,250.8,264],
    [1,true,205.6,234.4,252.6,258.6]
  ]],
  [497,-130246104,-2075138934,[[-1,true,13,25.2,37.2,47,57.6,68]]]
];
const neighbours=[85,253,486,487,488,490,491,492,495,496,497,617,618];
const hash=a=>a.reduce((h,v)=>Math.imul(h,31)+v|0,0);
const local=([x,z])=>x>=-4660&&x<=-1600&&z>=3500&&z<=7110;

function route(packed){
  const p=[],L=[0];
  for(let i=0;i<packed.length;i+=2){
    p.push([packed[i]/10,packed[i+1]/10]);
    if(i)L.push(L.at(-1)+Math.hypot(packed[i]-packed[i-2],packed[i+1]-packed[i-1])/10);
  }
  return {p,L,len:L.at(-1)};
}

// Keep each low shrub beside its road. Exclude the water, entrance
// screens and the existing pads of Fifth, Sixth and 蝶舞七街.
function fitShrubs(data,localItems,marked,moves){
  const pads=marked.concat(data.bays.filter(local)).map(([x,z,a])=>[x,z,Math.sin(a/100),Math.cos(a/100)]);
  const plants=localItems.filter(t=>t[2]<4);
  const blocks=[];
  for(const b of data.buildings){
    const p=b[4];
    if(!local(p))continue;
    const x=[],z=[];
    for(let j=0;j<p.length;j+=2){x.push(p[j]);z.push(p[j+1])}
    blocks.push([Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z)]);
  }
  const roads=[];
  for(const i of neighbours){
    const [,w,,,,p]=data.roads[i];
    for(let j=2;j<p.length;j+=2)roads.push([p.slice(j-2,j),p.slice(j,j+2),w*5]);
  }
  const onPad=(x,z,r,limit=pads.length)=>{
    for(let i=0;i<limit;i++){
      const [u,v,s,c]=pads[i],a=x-u,b=z-v;
      if(Math.abs(a)>50||Math.abs(b)>50)continue;
      if(Math.max(0,Math.abs(a*s+b*c)-29)**2+Math.max(0,Math.abs(a*c-b*s)-17.5)**2<(r+.8)**2)return true;
    }
    return false;
  };
  for(const t of plants){
    const [u,v,k,m]=t,r=m/10;
    if(k!==2||!onPad(u,v,r,marked.length))continue;
    search:for(let d=8;d<=120;d+=5){
      for(let j=0;j<16;j++){
        const a=j*Math.PI/8,x=u+Math.round(d*Math.cos(a)),z=v+Math.round(d*Math.sin(a));
        if(z>3820&&z<4000&&x> -3260&&x< -3000)continue;
        if(blocks.some(([l,h,n,s])=>x>l-r&&x<h+r&&z>n-r&&z<s+r))continue;
        if(onPad(x,z,r)||roads.some(([p,q,w])=>segmentDistance(x,z,p,q)<w+r+3))continue;
        if(plants.some(p=>{
          const [X,Z]=moves.get(p)??p;
          return t!==p&&(x-X)**2+(z-Z)**2<(r+6)**2;
        }))continue;
        moves.set(t,[x,z,k,m]);
        break search;
      }
    }
  }
}

export function kangyiSideParking(data,graded){
  if(data.kangyiSideBays||!data.items||!data.bays||!data.buildings||data.zones?.[7]?.[0]!=='祈福新邨康怡居')return data;
  if(neighbours.some(i=>!data.roads?.[i]?.[5]))return data;
  const nearby=data.items.filter(local),bays=data.bays.filter(local);
  const moves=new Map(),extra=[],marked=[];
  for(const [id,path,cars,groups] of rows){
    const road=data.roads?.[id];
    if(road?.[1]!==5.5||!road[5]||hash(road[5])!==path)return data;
    const r=route(road[5]);
    const source=nearby.filter(([x,z,k])=>k===4&&(id!==85||z>=3600&&z<=5590)&&
      r.p.some((p,i)=>i&&segmentDistance(x/10,z/10,r.p[i-1],p)<3.2));
    if(hash(source.flat())!==cars)return data;
    for(const [side,parallel,...stations] of groups)for(const d of stations){
      const [x,z,u,v]=at(r,d),h=side*(road[1]/2+(parallel?1.7:2.86));
      const X=Math.round((x-v*h)*10),Z=Math.round((z+u*h)*10);
      const A=Math.round(100*(parallel?Math.atan2(u,v):Math.atan2(-v,u)));
      const bay=[X,Z,A],t=source.shift();
      const old=bays.find(b=>b[0]===t[0]&&b[1]===t[1]);
      if(old)moves.set(old,bay);
      else extra.push(bay);
      marked.push(bay);
      moves.set(t,[X,Z,4,A+(Math.cos((t[3]-A)/100)<0?314:0)]);
    }
  }
  fitShrubs(data,nearby,marked,moves);
  for(const bay of marked)graded.add(bay);
  const move=t=>moves.get(t)??t;
  return {...data,items:data.items.map(move),bays:data.bays.map(move).concat(extra),kangyiSideBays:new Set(marked)};
}
