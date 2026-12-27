// Follow the westbound carriageway through its shallow bend, under the
// club link, and stop between the palms opposite the centre of the podium.
import {at} from './world.js';
import {itinerary} from './routing.js';

export const officeSpeed=1.79;
const start=18,end=98;
export function officeTrip(roads){
  const r=roads[333];
  if(r?.one!==1||r.w!==7.6||!(r.L[1]>start&&r.L[2]>end)||
     r.p[0][0]!==757||r.p[0][1]!==-899.4||r.p[1][0]!==716.6||r.p[1][1]!==-906.4||
     r.p[2][0]!==617.7||r.p[2][1]!==-908.2)return null;
  const [x,z]=at(r,start),[X,Z]=at(r,end);
  const route=itinerary([{r,start,end:r.L[1]},{r,start:r.L[1],end}],{x,z},
    {x:X,z:Z,en:'Clifford Group Centre',zh:'祈福集团中心'});
  // The old survey parked a car 4.3 m past the stop, on the new zebra.
  // Keep the original approach safe on older maps. Use the normal
  // avoidance range along the parked row, then ease it down to 3.5 m
  // so that the rider never begins a passing manoeuvre at the finish.
  const target=route.target;
  route.target=position=>{
    const aim=target(position);
    return {...aim,d:Math.min(end,aim.d),parkedReach:Math.max(3.5,Math.min(6.5,route.length-position-2.5))};
  };
  return route;
}

const ease=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
export function officeView(d,remaining){
  const approach=ease(d/17),bend=ease((d-15)/17),forward=ease((d-34)/20);
  const front=ease((18-remaining)/15);
  return {pan:-(.205*approach+.325*bend)*(1-forward)-1.385*front,
    tilt:.175+.61*approach*(1-forward)+.604*front+.097*ease(1-Math.abs(d-55)/10)};
}
