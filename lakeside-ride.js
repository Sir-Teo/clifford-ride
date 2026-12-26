// Approach the west-facing gate from the south. Return to road 19 after the ride.
import {itinerary} from './routing.js';
import {at} from './world.js';
export const lakesideSpeed=1.94;
export function bendTrip(r,start,end,en,zh){
  if(!r||r.one||r.len<Math.max(start,end)||start===end)return null;
  const path=[],dir=Math.sign(end-start);
  let a=start;
  for(const b of [...r.L].sort((a,b)=>dir*(a-b))){
    if(dir*(b-a)<=0||dir*(end-b)<=0)continue;
    path.push({r,start:a,end:b});a=b;
  }
  path.push({r,start:a,end});
  const [x,z]=at(r,start),[X,Z]=at(r,end);
  return itinerary(path,{x,z},{x:X,z:Z,en,zh});
}
export function lakesideTrip(roads){
  const r=roads[19];
  if(r?.n!=='倚湖路'||Math.abs(r.L[8]-88.8)>.1||!(r.len>300))return null;
  return bendTrip(r,300,96.5,'Clifford International Kindergarten','祈福倚湖湾幼儿园');
}
const ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
export function lakesideView(d,remaining){
  const arc=ease(1-Math.abs(d-49)/39),tower=ease(1-Math.abs(d-124)/34);
  const stop=ease((45-remaining)/42);
  return {pan:.91*arc+.71*tower-1.48*stop,tilt:.105+.23*arc+.31*tower+.144*stop};
}
