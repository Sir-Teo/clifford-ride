// From the west end of 湖景一街, looking south across the two sites.
import {at} from './world.js';
import {itinerary} from './routing.js';

export const stationSpeed=1.98;
export function stationTrip(roads){
  const r=roads[647];
  if(!r||r.one||r.n!=='湖景一街')return null;
  const start=r.len-7,end=r.len-90;
  const [x,z]=at(r,start),[X,Z]=at(r,end);
  if(Math.hypot(X+379.9,Z-849.7)>.1||r.L.at(-2)>=end)return null;
  return itinerary([{r,start,end}],{x,z},{x:X,z:Z},
    {en:'Hujing 1st Street · Station and hall',zh:'湖景一街 · 消防站东侧'});
}
const ease=t=>(t=Math.min(1,Math.max(t,0)),t*t*(3-2*t));
export function stationView(distance,remaining){
  const south=ease((32-remaining)/29);
  const station=ease(1-Math.abs(distance-39)/27);
  return {pan:-.46-.88*station-1.11*south,tilt:.154+.133*station+.032*south};
}
