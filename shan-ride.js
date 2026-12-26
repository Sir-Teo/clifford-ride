import {at} from './world.js';
import {itinerary} from './routing.js';

export const shanSpeed=2.3;

// South spine, western half of the pool arc, short diagonal and north
// spine. Split on every vertex so a turn never cuts across the gardens.
export function shanTrip(roads){
  const south=roads[22],ring=roads[15],cross=roads[12],north=roads[13];
  const path=[];
  function follow(r,from,to){
    const steps=[from,...r.L.filter(d=>d>Math.min(from,to)&&d<Math.max(from,to)),to];
    if(to<from)steps.sort((a,b)=>b-a);
    for(let j=1;j<steps.length;j++)path.push({r,start:steps[j-1],end:steps[j]});
  }
  follow(south,7,south.len);
  follow(ring,ring.L[15],ring.L[6]);
  follow(cross,0,cross.L[1]);
  follow(north,0,north.L[1]-5);
  const [x,z]=at(south,7),[X,Z]=at(north,path.at(-1).end);
  return itinerary(path,{x,z},{x:X,z:Z,en:'Spring Garden',zh:'山泉居'});
}

const ease=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
export function shanView(d,remaining){
  // Settle the gaze before the two sharp turns. Look into the ring
  // only while alongside the D-shaped pool.
  const pool=ease((d-262)/16)*ease((318-d)/16);
  const rows=(ease((236-d)/21)+ease((d-359)/19))*ease(remaining/18);
  const pan=.74*Math.sin(d*.042)*rows;
  return {pan:pan-1.18*pool,tilt:.115+.29*pan*pan-.073*pool};
}
