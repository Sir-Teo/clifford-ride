import {itinerary} from './routing.js';
import {at} from './world.js';

export const mingduSpeed=2.04;
export function mingduTrip(roads){
  const r=roads[20],start=1586,end=1828.2;
  if(!r||r.one||!(r.L[52]>end))return null;
  const [x,z]=at(r,start),[X,Z]=at(r,end);
  if(Math.hypot(X+612.4,Z+129.14)>.15)return null;
  const points=[start,...r.L.filter(s=>s>start&&s<end),end];
  const path=points.slice(1).map((d,i)=>({r,start:points[i],end:d}));
  return itinerary(path,{x,z},{x:X,z:Z,en:'Clifford Landmark · South gate',zh:'祈福名都 · 南门'});
}
const ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
const look=(s,w)=>ease(1-Math.abs(s)/w);
export function mingduView(distance,remaining){
  const street=ease(distance/42),gate=ease((56-remaining)/54);
  const towers=look(distance-85,39)+look(distance-167,32);
  return {pan:.51*street+.47*towers+1.055*gate,tilt:.135+.5*towers+.03*gate};
}
