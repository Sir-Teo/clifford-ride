// Follow the one-way access lane past the former bus platforms, ending
// on the shallow bend above the plaza before the road turns north.
import {at} from './world.js';
import {itinerary} from './routing.js';

export const yardSpeed=1.89;
const start=8,end=176;
export function yardTrip(roads){
  const r=roads[538];
  if(r?.c!==7||r.w!==5.5||r.one!==1||!(r.L?.[9]<end&&r.L[10]>end+2)||
    r.p?.slice(0,11).flat().reduce((h,q)=>Math.imul(h,31)+Math.round(q*10)|0,0)!==-1406534835)return null;
  const stops=[start,...r.L.slice(1,10),end];
  const path=stops.slice(1).map((to,i)=>({r,start:stops[i],end:to}));
  const [x,z]=at(r,start),[X,Z]=at(r,end);
  const route=itinerary(path,{x,z},{x:X,z:Z,en:'Former bus station · Clifford Square',zh:'原祈福巴士总站 · 祈福广场'});
  // A full six-metre look-ahead would start following the next bend toward
  // parked cars. Keep steering within the final straight until arrival.
  const target=route.target;
  route.target=d=>{
    const aim=target(d);
    return {...aim,d:Math.min(aim.d,end+2)};
  };
  return route;
}

const ease=u=>(u=Math.min(1,Math.max(0,u)),u*u*(3-2*u));
export function yardView(d,remaining){
  // The first bend gives a view along the platforms. Look up through the
  // near roof, then across the bays before turning toward the flowers.
  const west=ease(1-Math.abs(d-22)/17);
  const eaves=ease(1-Math.abs(d-72)/26);
  const bays=ease(1-Math.abs(d-103)/29);
  const square=ease((40-remaining)/38);
  return {
    pan:-.79*west-.48*eaves-1.27*bays-1.35*square,
    tilt:.165+.055*west+.41*eaves+.15*bays+.15*square
  };
}
