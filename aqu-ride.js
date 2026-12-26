import {aquStreet} from './aqu-site.js';
import {at} from './world.js';
import {itinerary} from './routing.js';

export const aquSpeed=2.08;
export const aquSigns=[[8,866.68,-326.62],[10,1118.43,-254.03]];

// The same through street also has local names in C and B.
export function fuxiangName(r,x){
  return r?.n&&aquStreet(r.i,x)?r.n.replace(/^福华/,'福祥'):r?.n;
}

// Ride into the A section of 8th Street from the west. The photographed
// no-entry sign at the far end of 10th faces the opposite direction.
export function aquTrip(roads){
  const path=[];
  function part(i,start,end,head=0,tail=0){
    const r=roads[i],dir=Math.sign(end-start);
    if(!r||r.L.length<=Math.max(start,end))return false;
    for(let j=start;j!==end;j+=dir){
      path.push({r,start:r.L[j]+(j===start?dir*head:0),
                   end:r.L[j+dir]-(j+dir===end?dir*tail:0)});
    }
    return true;
  }
  if(!part(251,2,3,6.6)||!part(48,18,20)||!part(703,3,2)||!part(698,11,10)||
     !part(259,2,3,0,14.1))return null;
  const first=path[0],last=path.at(-1);
  const [x,z]=at(first.r,first.start),[X,Z]=at(last.r,last.end);
  const trip=itinerary(path,{x,z},{x:X,z:Z,en:'District A, Fuxiang 10th Street',zh:'A区 · 福祥十街'});
  for(const turn of trip.turns){
    if(turn.name===roads[703].n)turn.name=fuxiangName(roads[703],910);
    if(turn.name===last.r.n)turn.name=fuxiangName(last.r,X);
  }
  return trip;
}

const ease=u=>(u=Math.min(1,Math.max(0,u)),u*u*(3-2*u));
export function aquView(d,remaining){
  const part=(start,end)=>ease((d-start)/27)*ease((end-d)/29);
  const look=part(16,228)+part(306,548)+ease((239-remaining)/27);
  const panorama=.72*look*Math.sin(.061*d-.65);
  const first=1-ease((d-2.4)/15),last=1-ease((remaining-4)/28);
  return {pan:panorama*(1-last)-first*(.84+.35*ease(d/4))+last*1.28,
          tilt:.116+.24*panorama*panorama+.041*first+.044*last};
}
