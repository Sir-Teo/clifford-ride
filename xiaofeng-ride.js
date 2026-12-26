import {bendTrip} from './lakeside-ride.js';
import {at} from './world.js';
export const xiaofengSpeed=1.95;
export function xiaofengTrip(roads){
  const r=roads[20];
  if(!(r?.L?.[9]>252))return null;
  const [x,z]=at(r,132.25);
  if(Math.hypot(x+628.13,z-848.04)>.2)return null;
  return bendTrip(r,280.25,132.25,'Xiaofeng Garden','晓峰园');
}
const ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
export function xiaofengView(d,remaining){
  const hill=ease(1-Math.abs(d-84)/50),gate=ease((41-remaining)/38);
  return {pan:-.79*hill-1.53*gate,tilt:.12+.46*hill+.24*gate};
}
