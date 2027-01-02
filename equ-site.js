// E区 and 翠湖居 occupy the same old map zone. Each continuous block
// stays a single map footprint, regardless of the number of stairwells.
import {layout} from './equ-plan.js';
import {sceneBuildings} from './hupan-site.js';
import {raised} from './lake-drive-plan.js';

const roads=[4,9,10,192,620,622,651,673,674,675,676,677,678,679,680,681,682,683];
const signature=ns=>ns.reduce((s,n)=>Math.imul(s,31)+n|0,0);
const storeys={V:3,S:4,L:4,B:4,H:6,J:6,Q:6,T:5};
export function fitEqu(ground){
  const garden=raised(ground);
  return layout().map((s,index)=>{
    // The two rows over the lake stand on a raised garden, one floor taller.
    const lake=s.k==='T'&&s.road[1]===620;
    return {...s,index,seed:73913+index*193,lake,
      base:(lake?garden:ground)(s.x,s.z)+.16,floors:lake?6:storeys[s.k]};
  });
}

export function equModel(data,ground){
  if(data.equ||data.zones?.[36]?.[0]!=='祈福新邨E区')return data;
  const prior=data.buildings.slice(5002,5354);
  if(prior.length!==352||!prior.every(([k,h,use,name,p])=>
    k===0&&(h===4||h===5)&&use===1&&!name&&(p.length===16||p.length===8))||
    signature(prior.flatMap(b=>b[4]))!==-1418817250||
    signature(data.yards?.slice(2936,3254).flat()??[])!==41328185||
    roads.some(i=>!data.roads?.[i]?.[5])||
    signature(roads.flatMap(i=>data.roads[i][5]))!==-1692405966)return data;
  const sites=fitEqu(ground),removed=new Set(prior);
  const buildings=sceneBuildings(data).filter(b=>!removed.has(b));
  for(const s of sites)buildings.push([0,s.floors,1,'',s.p.flat().map(v=>10*v),2]);
  // The generated pole sits across the mouth of a perpendicular bay.
  // Keep the light over 绿怡南路, just beyond the last car in this pocket.
  const i=data.items.findIndex(t=>t[2]===3&&t[0]===2763&&t[1]===945);
  const items=i<0?data.items:data.items.slice();
  if(i>=0)items[i]=[2814,...items[i].slice(1)];
  return {...data,items,equ:{sites,removed,buildings}};
}

export function equPoint(s,u,v){
  const c=Math.cos(s.a),t=Math.sin(s.a);
  return [s.x+c*u-t*v,s.z+t*u+c*v];
}

// Keep the map outline simple but allow the front wheel to reach each
// door behind the jambs. The local v axis points south on both sides.
export function rowBoundary(s,doors){
  const a=s.w/2,b=s.d/2,h=s.k==='V'?.67:.92;
  const front=s.side*(b-.065),back=-s.side*b;
  const ring=[[-a,back],[-a,front]];
  for(const {u,v} of doors)
    ring.push([u-h,front],[u-h,v],[u+h,v],[u+h,front]);
  ring.push([a,front],[a,back]);
  return ring.map(([u,v])=>equPoint(s,u,v));
}
