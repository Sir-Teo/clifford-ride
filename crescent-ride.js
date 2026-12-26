import {bendTrip} from './lakeside-ride.js';
import {at} from './world.js';
export const crescentSpeed=2.02;
export function crescentTrip(roads){
  const r=roads[20];
  if(!(r?.L[26]>819)||r.one)return null;
  const [x,z]=at(r,757);
  if(Math.hypot(x+1095.89,z-499.5)>.2)return null;
  return bendTrip(r,639,757,'Western bend','西侧弯道');
}
const ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
export function crescentView(d,remaining){
  const side=ease(1-Math.abs(d-55)/38),end=ease((34-remaining)/31);
  return {pan:-.78*side-1.885*end,tilt:.095+.16*side+.115*end};
}
