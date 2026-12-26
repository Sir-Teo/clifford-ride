import {itinerary} from './routing.js';
import {at} from './world.js';

export const huoliSpeed=2.07;
export function huoliTrip(roads){
  const entry=roads[332],bend=roads[570],avenue=roads[568],front=roads[569];
  if(!entry?.L[4]||!bend?.one||!avenue?.L[9]||!avenue.one||!entry.one||!front||front.one)return null;
  const path=[];
  for(const [r,start,end] of [[entry,151,entry.L[4]],[bend,0,bend.len],[avenue,avenue.L[8],avenue.len],[front,front.len,150]]){
    const dir=Math.sign(end-start),last=path.at(-1);
    if(last){
      const [x,z]=at(last.r,last.end),[a,b]=at(r,start);
      if(Math.hypot(x-a,z-b)>.001)return null;
    }
    let d=start;
    for(const s of dir===1?r.L:[...r.L].reverse()){
      if((s-d)*dir<=0||(end-s)*dir<=0)continue;
      path.push({r,start:d,end:s});
      d=s;
    }
    path.push({r,start:d,end});
  }
  const [x,z]=at(entry,151),[X,Z]=at(front,150);
  return itinerary(path,{x,z},{x:X,z:Z,en:'Dynamic Garden · South gate',zh:'活力花园 · 南门'});
}
const ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
const look=(s,w)=>ease(1-Math.abs(s)/w);
export function huoliView(distance,remaining){
  const end=ease((32-remaining)/29);
  const pan=-.89*look(distance-44,37)-.98*look(distance-135,32)+.70*look(distance-208,22)
    -1.43*look(distance-249,29)-.95*look(remaining-85,28)-.87*look(remaining-49,18)-1.47*end;
  return {pan,tilt:.11+.37*pan*pan-.69*end-.69*look(distance-249,29)**2};
}

export function huoliLook(hash){
  switch(hash){
    case '#northwing':return {x:206,z:-803,d:44,yaw:1.16,p:.59,focus:7.4};
    case '#poolwalk':return {x:30,z:-705,d:32,yaw:-.75,p:.285,focus:2.9};
    case '#stonepair':return {x:-6.4,z:-715.1,d:10.85,yaw:-.03,p:.067,focus:3.67};
  }
}
