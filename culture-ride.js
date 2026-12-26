import {itinerary} from './routing.js';
import {at} from './world.js';

export const cultureSpeed=1.97;
export function cultureTrip(roads){
  const r=roads[174],start=361,end=284.93;
  if(r?.n!=='福华七街'||r.one||!(r.L[2]>start&&r.L[1]<end))return null;
  const [x,z]=at(r,start),[X,Z]=at(r,end);
  if(Math.hypot(X-699.23,Z+371.9)>.1)return null;
  return itinerary([{r,start,end}],{x,z},{x:X,z:Z,en:'Cultural Club tennis courts',zh:'祈福文化会所网球场'});
}
const ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
export function cultureView(distance,remaining){
  const east=ease(distance/24),tennis=ease((32-remaining)/29);
  return {pan:-1.1*east-.46*tennis,tilt:.095+.08*east-.047*tennis};
}
