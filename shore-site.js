// The numbered tower footprints already follow the ground positions.
// Only the unnumbered entrance building needs a replacement here.
import {lobbyTerrace} from './horizon-bend.js';
import {lowBlocks} from './yihu-plan.js';
import {lakeBasin,lakeClub} from './lake-courts.js';
import {sceneBuildings} from './hupan-site.js';

const hash=ns=>ns.reduce((h,v)=>Math.imul(h,31)+v|0,0);
const record=(style,floors,ring)=>[style,floors,1,'',ring,0];
export function shoreModel(data,terrain,box,ground){
  if(data.shore||data.zones?.[14]?.[0]!=='祈福新邨天湖居'||data.zones?.[16]?.[0]!=='祈福新邨倚湖湾')return data;
  const old=data.buildings[1141];
  if(old?.[0]!==2||old[3]||hash(old[4])!==372603374||
      hash(data.buildings.slice(1124,1154).flatMap(b=>b[4]))!==1639093999||
      hash(data.roads?.[19]?.[5]??[])!==889006150||
      hash(data.roads?.[241]?.[5]??[])!==-2089870213||
      hash(data.roads?.[240]?.[5]??[])!==-862060745||data.roads[240][3]!==1)return data;
  const source=sceneBuildings(data);
  if(!source.includes(old))return data;
  lakeBasin(terrain,box);
  const north=lobbyTerrace(terrain,box);
  const sites=lowBlocks.map(s=>({...s,seed:505+s.index,base:ground(s.x,s.z)+.16}));
  const p=[];
  for(let i=0;i<old[4].length;i+=2)p.push([old[4][i]/10,old[4][i+1]/10]);
  const atrium={p,x:1307.7,z:231.3,floors:4,seed:33541,base:ground(1307.7,231.3)+.16};
  const buildings=source.map(b=>b===old?record(5,atrium.floors,old[4]):b);
  const append=(k,n,ring)=>buildings.push(record(k,n,ring.flat().map(v=>10*v)));
  for(const s of sites)append(1,5,s.p);
  append(5,2,lakeClub);
  return {...data,shore:{source,old,atrium,sites,buildings,north}};
}
