import {itinerary} from './routing.js';
import {at} from './world.js';

export const yuxianSpeed=2.06;
export function yuxianTrip(roads){
  const row=roads[707],road=roads[705];
  if(row?.n!=='福华二十街'||road?.n!=='福宁路'||road.p.length!==10)return null;
  const [x,z]=at(row,91),[u,v]=at(row,row.L[1]),[a,b]=at(road,road.L[2]);
  if(Math.hypot(u-a,v-b)>.001)return null;
  const path=[{r:row,start:91,end:row.L[1]}];
  for(let i=3;i<road.L.length;i++)path.push({r:road,start:road.L[i-1],end:road.L[i]});
  const [X,Z]=at(road,road.len);
  return itinerary(path,{x,z},{x:X,z:Z,en:'Funing Road · Yuxian School',zh:'福宁路 · 毓贤学校'});
}
const ease=t=>(t=Math.max(0,Math.min(t,1)),t*t*(3-2*t));
const glance=(d,c,w)=>ease(1-Math.abs(d-c)/w);
export function yuxianView(d,remaining){
  const end=ease((31-remaining)/28);
  const pan=-.78*glance(d,38,23)+.65*glance(d,78,22)-.97*glance(d,125,29)
    -.8*glance(d,179,29)-1.49*glance(remaining,80,27)-.82*glance(remaining,56,19)-1.23*end;
  return {pan,tilt:.09+.105*pan*pan+.023*glance(remaining,80,27)+.055*end};
}
