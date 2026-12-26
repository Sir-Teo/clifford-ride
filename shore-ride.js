// Independent bicycle routes around opposite sides of the lake. Split
// every leg at the actual vertices to keep both riders on the curved road.
import {at} from './world.js';
import {itinerary} from './routing.js';

function trip(roads,legs,en,zh){
  const path=[];
  for(const [i,from,to] of legs){
    const r=roads[i];
    if(!r||!(from>=0&&to<=r.len&&to>from))return null;
    const last=path.at(-1);
    if(last){
      const [x,z]=at(last.r,last.end),[a,b]=at(r,from);
      if(Math.hypot(x-a,z-b)>.001)return null;
    }
    let start=from;
    for(const end of r.L)if(end>start&&end<to){
      path.push({r,start,end});
      start=end;
    }
    path.push({r,start,end:to});
  }
  const first=path[0],last=path.at(-1);
  const [x,z]=at(first.r,first.start),[X,Z]=at(last.r,last.end);
  return itinerary(path,{x,z},{x:X,z:Z,en,zh});
}

const ease=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
const glance=(d,centre,radius)=>ease(1-Math.abs(d-centre)/radius);
export const yihuSpeed=2.11,tianhuSpeed=2.17;
export function yihuTrip(roads){
  if(roads[19]?.n!=='倚湖路')return null;
  return trip(roads,[[19,191,829.5]],'Yihu Road, Phase II','倚湖路 · 倚湖湾二期');
}
export function yihuView(d,remaining){
  const end=ease((33-remaining)/29);
  // Southbound past the club. Turn left towards the lower houses as
  // the street runs west and glance right towards the tower lobbies.
  const pan=-glance(d,20,34)+.88*glance(d,190,35)-.93*glance(d,244,35)
    +.85*glance(d,327,39)-.67*glance(d,372,24)+.83*glance(d,407,28)
    -.96*glance(d,456,32)+.86*glance(d,519,40)+.72*glance(d,580,26)+1.36*end;
  return {pan,tilt:.118+(pan<0?.325:.158)*pan*pan};
}
export function tianhuTrip(roads){
  const main=roads[241],ring=roads[240];
  if(main?.n!=='祈福天湖一街'||!ring?.L[18])return null;
  // Remain on the one-way loop up to the north entrance.
  return trip(roads,[[241,13,main.len],[240,ring.L[18],ring.len]],
    'Tianhu 1st Street, north entrance','祈福天湖一街 · 北入口');
}
export function tianhuView(d,remaining){
  const end=ease((29-remaining)/24);
  const pan=.89*glance(d,113,38)+.77*glance(d,176,30)+.84*glance(d,276,31)
    +.86*glance(d,330,25)+.92*glance(d,409,36)+.74*glance(d,464,24)
    +.87*glance(d,588,34)+.74*glance(d,677,29)+1.18*end;
  return {pan,tilt:.103+.24*pan*pan-.24*end};
}
