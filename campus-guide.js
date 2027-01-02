// Which named school spot a link or a walker's position belongs to.
// See docs/campus-grounds.md.
import {trailStart} from './school-trail.js';
import {showcaseStops,facilityStops} from './international-plan.js';
import {campusStops,groundStart} from './campus-grounds.js';
import {sideline} from './school-sports-layout.js';
import {poolStop} from './school-pool-stand.js';
export const campusStart=hash=>groundStart(hash)||
  [...showcaseStops,...facilityStops].find(s=>hash==='#showcase/'+s.id)||trailStart(hash);
// The west baselines and the tiled walk extend well beyond the
// 18 m proximity label at their respective camera starts.
export function campusArea(x,z){
  if(z>=sideline&&z<=-336.53&&x>=338.75&&x<=400.76)return 'sideline';
  if(z>=-388&&z<sideline&&x>=341&&x<=392)return 'southcourts';
  return poolStop(x,z);
}
export function nearestStop(x,z,includeBuses=true){
  if(x<224||x>406||z< -584||z>76)return;
  const area=campusArea(x,z);
  if(area)return groundStart('#campus/'+area);
  let dist=Infinity,stop;
  for(const s of campusStops){
    if(!includeBuses&&s.id==='coaches')continue;
    const d=(x-s.x)**2+(z-s.z)**2;
    if(d<dist){stop=s;dist=d}
  }
  return stop;
}

// Frame only a fresh photo start. A player who has already moved or
// looked around should be able to keep composing their own shot.
export function campusFrame(body,look){
  const s=nearestStop(body.x,body.z);
  if(s?.photo&&Math.hypot(body.x-s.x,body.z-s.z)<.12&&
    Math.cos(body.h-s.h)>.9997&&Math.abs(look.y)<.02)return s.photo;
}
