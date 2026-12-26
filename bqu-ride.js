import {at} from './world.js';
import {itinerary} from './routing.js';

export const bquSpeed=2.12;

// Imagery shows 福临十一街 on this stretch of the continuous 11th Street
// axis. The shared map name 福华十一街 is correct in C区, further west.
export function fulinName(r,x){
  if(!r?.n||!r.p?.[2]||x<r.p[1][0]||x>r.p[2][0])return r?.n;
  return [174,251,703,259,261,702,701,700,699,258,709].includes(r.i)
    ?r.n.replace(/^福华/,'福临'):r.n;
}

export function bquTrip(roads){
  const start=roads[251],link=roads[698],end=roads[261];
  if(!start?.p[2]||!end?.p[2]||!link)return null;
  const join=([x,z])=>link.p.findIndex(([u,v])=>x===u&&z===v);
  const a=join(start.p[2]),b=join(end.p[2]);
  if(a<0||b<0||a===b)return null;
  const from=start.L[1]+10,to=end.L[1]+12;
  const path=[{r:start,start:from,end:start.L[2]}];
  for(let j=a;j!==b;){
    const next=j+Math.sign(b-a);
    path.push({r:link,start:link.L[j],end:link.L[next]});
    j=next;
  }
  path.push({r:end,start:end.L[2],end:to});
  const [x,z]=at(start,from),[X,Z]=at(end,to);
  const trip=itinerary(path,{x,z},{x:X,z:Z,en:'District B, Fulin 11th Street',zh:'B区 · 福临十一街'});
  trip.turns.at(-1).name=fulinName(end,X);
  return trip;
}

const ease=u=>(u=Math.max(0,Math.min(1,u)),u*u*(3-2*u));
export function bquView(d,remaining){
  // Look through both turns, then turn towards the old green plate.
  const first=ease(d/18)*ease((223-d)/26);
  const last=ease((221-remaining)/28);
  const sweeping=.74*Math.sin(.061*d-.2)*(first+last);
  const sign=ease((39-remaining)/35);
  return {pan:sweeping*(1-sign)+1.27*sign,
    tilt:(.121+.21*sweeping*sweeping)*(1-sign)+.18*sign};
}
