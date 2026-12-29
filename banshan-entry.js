// The original hillslope footprints rotate independently. Use the same
// inferred side and stepped entrance as the detailed tower model.
import {buildLobby,lobbyRisers} from './tower-entry.js';

export function hillsideDoors(site,index){
  const {D,tops,ground,pts}=site;
  const doors=[];
  if(!D.banshan)return doors;
  for(let i=1138;i<=1140;i++){
    const b=D.buildings[i],ring=pts(b[4]);
    const t=tops.find(t=>t.st===2&&t.floors===32&&t.name===b[3]&&t.p.length===ring.length&&
      t.p.every(([x,z],j)=>x===ring[j][0]&&z===ring[j][1]));
    if(!t)continue;
    const entry=index?index(i,t.p,t.lo):t.lobby;
    if(!entry)continue;
    if(index){
      t.lobby=entry;
      buildLobby(entry,site.box,site.buf,null,ground,site.sign);
    }
    doors.push(entry);
  }
  return doors;
}

// At the high end of the crossfall the first treads are partly buried.
// The path and native terrain remain the lower bound in the shared surf().
export function hillsideLift(doors,x,z,ground){
  if(x<1112||x>1232||z<276||z>381)return 0;
  for(const e of doors){
    const u=(x-e.x)*e.dx+(z-e.z)*e.dz,d=(z-e.z)*e.dx-(x-e.x)*e.dz;
    if(d<0||d>e.apron||Math.abs(u)>e.half-.06)continue;
    if(d>e.depth)return Math.abs(u)<=1.36?.055:0;
    const n=lobbyRisers(e),k=Math.min(n,1+Math.floor((e.depth-d)/.265));
    return Math.max(0,e.low+(e.y-e.low)*k/n-ground(x,z));
  }
  return 0;
}
