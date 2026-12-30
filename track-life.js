// 祈福新邨学校, see docs/estates-track.md. Lane centres are measured
// from the painted outer edge. Leave a free lane between passing walkers.
import {circuit} from './campus-life.js';

export function trackPaths(){
  const lane=(n,speed,start)=>({...circuit(-551,-25,78,45.3-(6.5-n)*1.21,speed,start),lift:.089});
  // Same-lane walkers share a pace so they never catch one another.
  return [
    lane(1,1.47,19),lane(1,1.47,261),
    lane(3,1.55,62),lane(3,1.55,338),
    lane(5,1.22,64),lane(5,1.22,182)
  ];
}
