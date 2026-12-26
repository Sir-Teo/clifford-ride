// Turn at the west end of the sports ground and finish on the public road.
import {itinerary} from './routing.js';
import {at} from './world.js';

export const yuxiuSpeed=2.04;
export function yuxiuTrip(roads){
  const south=roads[14],west=roads[20];
  if(!south||!west||south.one||west.one||!(south.L[14]>300)||!(west.L[32]>1155.45))return null;
  const start=south.L[14],turn=west.L[29],end=1155.45;
  const [x,z]=at(south,start),[X,Z]=at(west,end),[a,b]=at(south,south.len),[A,B]=at(west,turn);
  if(Math.hypot(a-A,b-B)>.001||Math.hypot(x+935.9,z-280.1)>.1||Math.hypot(X+1118.14,Z-103)>.1)return null;
  const path=[];
  for(const [r,l,h] of [[south,start,south.len],[west,turn,end]]){
    const q=[l,...r.L.filter(s=>s>l&&s<h),h];
    for(let i=1;i<q.length;i++)path.push({r,start:q[i-1],end:q[i]});
  }
  return itinerary(path,{x,z},{x:X,z:Z,en:'Yuxiu Primary School',zh:'毓秀小学'});
}
const ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
const look=(d,w)=>ease(1-Math.abs(d)/w);
export function yuxiuView(distance,remaining){
  const hall=look(distance-62,57),track=look(distance-141,55);
  const west=look(remaining-82,43),drive=ease((42-remaining)/39);
  return {pan:-1.32*hall-1.23*track+.78*west-1.57*drive,tilt:.105+.12*hall+.07*west+.13*drive};
}
