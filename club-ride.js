// The west frontage is on the narrow, two-way lane under the shopping
// bridge. Follow it south on the right, leaving the parked row to the left.
import {at} from './world.js';
import {itinerary} from './routing.js';

const start=157,end=17;
export const clubSpeed=2.15;
export function clubTrip(roads){
  const r=roads[614];
  if(r?.one!==0||r.c!==7||r.w!==5.5||r.p?.length!==2||!(r.L?.[1]>start)||
    r.p[0][0]!==619.5||r.p[0][1]!==-716.1||r.p[1][0]!==618.6||r.p[1][1]!==-898.1)return null;
  const [x,z]=at(r,start),[X,Z]=at(r,end);
  return itinerary([{r,start,end}],{x,z},{x:X,z:Z,en:'Clifford Resort Center',zh:'祈福度假俱乐部'});
}

const ease=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
export function clubView(d,remaining){
  // Look along the lane under the bridge, then track the clock and
  // the rounded entrance. Calculate their bearings continuously as
  // we pass so the camera doesn't slow to a stop opposite each one.
  const corner=ease(1-Math.abs(d-10)/18),bridge=ease(1-Math.abs(d-30)/12);
  const clock=ease((d-33)/18)*ease((95-d)/26),door=ease((49-remaining)/27);
  const dial=Math.atan2(17,64.4-d),lobby=Math.atan2(29,remaining-14);
  return {pan:(.14+.45*corner)*(1-clock-door)+dial*clock+lobby*door,
    tilt:.19+.144*corner+.239*bridge+.30*clock+.11*door};
}

// Focus is above local ground. The final view stands inside the rooftop
// fencing, looking across a baseline towards the office tower.
export function clubLook(hash){
  switch(hash){
    // From the west lane. Keep the stone threshold and the top of
    // the crest in shot together, even on a landscape display.
    case '#clubclock':return {x:637,z:-808.7,d:20.23,yaw:-Math.PI/2,p:-.35,focus:7.63,fov:58};
    case '#waterpark':return {x:715,z:-801.6,d:34.8,yaw:2.12,p:.49,focus:3.8};
    case '#splash':return {x:707,z:-804.7,d:12.2,yaw:-1.59,p:.066,focus:2.05};
    case '#frog':return {x:746,z:-821,d:38.96,yaw:1.835,p:.18,focus:5.9};
    case '#tennis':return {x:648,z:-826,d:18.1,yaw:-.59,p:.082,focus:16.75};
  }
}
