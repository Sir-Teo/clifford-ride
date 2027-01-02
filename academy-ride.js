// South on 学院路, then the north entrance of the main drop-off loop.
import {itinerary} from './routing.js';
import {at} from './world.js';

export const academySpeed=2.02;

export function academyTrip(roads){
  const r=roads[192],loop=roads[409];
  if(r?.n!=='学院路'||r.one||!loop||loop.one||Math.abs(loop.len-110.525)>.02||
     !(r.L[2]>197&&Math.abs(r.L[3]-415)<.02))return null;
  const path=[{r,start:197,end:r.L[2]},{r,start:r.L[2],end:r.L[3]}];
  let start=loop.len;
  const end=55.57;
  for(const d of [...loop.L].reverse()){
    if(d>=start||d<=end)continue;
    path.push({r:loop,start,end:d});start=d;
  }
  path.push({r:loop,start,end});
  const [x,z]=at(r,197),[X,Z]=at(loop,end);
  return itinerary(path,{x,z},{x:X,z:Z,en:'Clifford School',zh:'祈福英语实验学校'});
}
const ease=t=>(t=Math.max(0,Math.min(t,1)),t*t*(3-2*t));
export function academyView(d,remaining){
  const hall=ease(1-Math.abs(d-28)/28),wing=ease(1-Math.abs(d-139)/43);
  const court=ease((24-remaining)/19);
  return {pan:1.12*hall+.93*wing+1.52*court,tilt:.109+.163*hall+.138*wing+.05*court};
}

export function academyLook(hash){
  switch(hash){
    case '#track':return {x:310,z:-447,d:181,p:.4,yaw:-2.62};
    case '#dorms':return {x:305,z:42.5,d:26.8,yaw:1.56,p:-.235,focus:10.7};
    case '#dormcourt':return {x:324,z:42,d:56,yaw:.025,p:.84,focus:3.8};
    case '#schoolyard':return {x:305,z:-84,d:41,p:1.02,yaw:3.47};
    case '#swim':return {x:360,z:-245,d:57,p:.68,yaw:-.38};
    case '#courtyard':return {x:311,z:-152,d:98,p:.685,yaw:-1.64};
  }
}
