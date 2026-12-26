import {at} from './world.js';
import {itinerary} from './routing.js';

export const equSpeed=2.04;

// Cross the school avenue between the terraces, return beside the
// broad courtyard houses and follow the skewed roofs on 25th Road.
// The trip finishes facing the last notched villa on 26th Road.
const legs=[[679,0,2],[681,2,3],[675,0,2],[682,1,0],[651,1,0],[192,11,12],[678,0,3]];
export function equTrip(roads){
  const path=[];
  for(const [i,a,b] of legs){
    const r=roads[i],dir=Math.sign(b-a);
    if(!r||r.L.length<=Math.max(a,b))return null;
    const last=path.at(-1);
    if(last){
      const [x,z]=at(last.r,last.end);
      if(Math.hypot(x-r.p[a][0],z-r.p[a][1])>.01)return null;
    }
    for(let j=a;j!==b;j+=dir)path.push({r,start:r.L[j],end:r.L[j+dir]});
  }
  const first=path[0],last=path.at(-1);
  first.start+=8;
  last.end-=25.4;
  const [x,z]=at(first.r,first.start),[X,Z]=at(last.r,last.end);
  return itinerary(path,{x,z},{x:X,z:Z,en:'District E, Cuihu 26th Road',zh:'E区 · 翠湖二十六路'});
}

const ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
export function equView(d,remaining){
  // A slow look to each side, returning to the road well before
  // every bend and crossing. Heading east, negative looks south.
  const glance=(centre,radius,angle)=>angle*ease(1-Math.abs(d-centre)/radius);
  const end=ease((34-remaining)/28);
  const pan=glance(21,27,.63)+glance(60,20,-.68)
    +glance(126,26,-.69)+glance(181,31,.73)+glance(220,19,-.48)
    +glance(324,24,.63)+glance(376,32,-.68)+glance(421,18,.47)
    +glance(480,20,-.53)+glance(518,19,.48)
    +glance(623,18,-.53)+glance(660,23,-.74)
    +glance(759,31,.71)+glance(829,17,-.54)+glance(863,18,.49)
    +glance(933,31,.67)-.96*end;
  return {pan,tilt:.102+.27*pan*pan};
}
