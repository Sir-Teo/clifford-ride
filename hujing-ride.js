import {at} from './world.js';
import {itinerary} from './routing.js';

// Street corner on 绿怡南路, overview across the avenue, then the
// near end of 12th Street. All three retain the orbit controls.
export function hujingLook(hash){
  if(hash==='#hujing26')return {x:97.94,z:99.2,d:17.59,yaw:2.425,p:-.292,focus:7,fov:68,minD:6,clearance:1.53};
  if(hash==='#hujingwest')return {x:-48.83,z:423.04,yaw:-1.58593,p:.43988,d:175.30,focus:10.82,fov:57.09,condenserRadius:104};
  if(hash==='#hujingroofs')return {x:94,z:529,d:36.4,yaw:1.04,p:.212,focus:14.91,fov:45,minD:12};
}

// Recede over the buildings on the other side of the road as the user
// zooms out. Below the photograph distance the upward view is unchanged.
export function streetPitch(eye,preset){
  const out=Math.max(0,eye.d-preset.d);
  return Math.max(eye.p,preset.p+(.56-preset.p)*out/(out+9.2));
}

export const hujingSpeed=2.28;

// Cross 12th Street, turn north between Lake View and the villas and
// return along 18th Street, at the change in the roof grouping.
export function hujingTrip(roads){
  const start=roads[667],link=roads[622],end=roads[650];
  const join=r=>link.p.findIndex(([x,z])=>x===r.p.at(-1)[0]&&z===r.p.at(-1)[1]);
  const a=join(start),b=join(end);
  if(a<0||b<0)return null;
  const path=[{r:start,start:8,end:start.len}];
  for(let j=a;j!==b;){
    const next=j+Math.sign(b-a);
    path.push({r:link,start:link.L[j],end:link.L[next]});
    j=next;
  }
  path.push({r:end,start:end.len,end:9});
  const [x,z]=at(start,8),[X,Z]=at(end,9);
  return itinerary(path,{x,z},{x:X,z:Z,en:'Lake View, 18th Street',zh:'湖景居 · 十八街'});
}

const ease=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
export function hujingView(d,remaining){
  // Face forward before both corners, then look up towards the bays.
  const turn=ease((218-d)/23)*ease(d/12)+ease((d-249)/19)*ease((384-d)/22)
    +ease((d-417)/21)*ease(remaining/22);
  const pan=.68*Math.sin(.049*d+.21)*turn;
  return {pan,tilt:.112+.32*pan*pan};
}
