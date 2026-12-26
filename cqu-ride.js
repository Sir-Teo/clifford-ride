import {at} from './world.js';
import {itinerary} from './routing.js';

export const cquSpeed=2.22;

// The two street photographs show different treatments of the arch
// on the south sides of 福华十一街 and 福华二十二街.
export function cquTrip(roads){
  const start=roads[261],link=roads[230],end=roads[686];
  const join=([x,z])=>link.p.findIndex(([u,v])=>x===u&&z===v);
  const a=join(start.p[1]),b=join(end.p[0]);
  if(a<0||b<0||a===b)return null;
  const path=[{r:start,start:8,end:start.L[1]}];
  for(let j=a;j!==b;){
    const next=j+Math.sign(b-a);
    path.push({r:link,start:link.L[j],end:link.L[next]});
    j=next;
  }
  path.push({r:end,start:0,end:end.len-10});
  const [x,z]=at(start,8),[X,Z]=at(end,end.len-10);
  return itinerary(path,{x,z},{x:X,z:Z,en:'District C, Fuhua 22nd Street',zh:'C区 · 福华二十二街'});
}
function ease(t){
  t=Math.max(0,Math.min(1,t));
  return t*t*(3-2*t);
}
export function cquView(d,remaining){
  const onLane=m=>ease((m-4)/18)*ease((157-m)/24);
  // Look towards the numbered terraces on the right heading east,
  // then towards the arched windows on the left on the return.
  const sweep=m=>.47+.305*Math.sin(.078*m-.25);
  const pan=-sweep(d)*onLane(d)+sweep(remaining)*onLane(remaining)
    -.41*Math.sin(.05*d)*ease((d-204)/23)*ease((576-d)/27);
  return {pan,tilt:.092+.29*pan*pan};
}
