// Hongfu Road looking towards the shops opposite Clifford School. The
// northern carriageway runs west. Keep its two bends in the guide line.
import {at} from './world.js';
import {basin} from './wonderland-basin.js';
import {itinerary} from './routing.js';

const start=325,end=510;
export const wonderlandSpeed=2;
export function wonderlandTrip(roads){
  const r=roads[568];
  if(r?.one!==1||r.n!=='鸿福路'||r.c!==4||r.w!==9||r.p?.length!==10||
    !(r.L?.[2]<start&&r.L[3]>start&&r.L[4]<end&&r.L[5]>end))return null;
  const path=r.p.slice(0,6).flat();
  if(path.reduce((h,v)=>Math.imul(h,31)+Math.round(v*10)|0,0)!==-189675347)return null;
  const a=r.L[3],b=r.L[4];
  const [x,z]=at(r,start),[X,Z]=at(r,end);
  return itinerary([{r,start,end:a},{r,start:a,end:b},{r,start:b,end}],
    {x,z},{x:X,z:Z,en:'Clifford Wonderland · Hongfu Road',zh:'祈福缤纷世界 · 鸿福路'});
}

// Distance along the ride, rightward glance and lift in radians. Return
// towards the road for the two sides of the truss, then follow the bend.
const looks=[
  [0,.43,.33],[27,1.28,.382],             // double red frame
  [45,.52,.295],[65,.982,.346],          // charcoal windows in stone
  [92,.086,.378],[103,.125,.602],        // bridge
  [117,.78,.414],[125,.97,.483],         // awnings just beyond the landing
  [134,.81,.41],[145,1.377,.49],         // square portal
  [157,1.446,.49]                        // restaurant sign
];
const ease=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
export function wonderlandView(d,remaining){
  let i=1;
  while(i<looks.length-1&&d>looks[i][0])i++;
  const [a,u,v]=looks[i-1],[b,U,V]=looks[i],f=ease((d-a)/(b-a));
  // On the final tangent the corner sign is 5.7 m west and 18.9 m
  // north of the bike's stopping point in the right lane. Follow its
  // changing bearing while braking, including the 8.2° road skew.
  const k=ease((26-remaining)/15);
  const corner=.144+Math.atan2(18.9-.143*remaining,5.7+.99*remaining);
  return {pan:-((u+(U-u)*f)*(1-k)+corner*k),tilt:(v+(V-v)*f)*(1-k)+.364*k};
}

export function wonderlandLook(hash){
  switch(hash){
    case '#silverpool':return {x:basin[0],z:basin[1],d:30.6,yaw:Math.PI-.56,p:.192,focus:10.29,fov:40,minHorizontalFov:48};
    case '#shopfront':return {x:313,z:-621,d:20.6,yaw:-.172,p:-.205,focus:6.85};
    case '#southbridge':return {x:353,z:-607,d:35,yaw:1.477,p:-.068,focus:7.3};
    // Look over both goals from just north of the sports hall.
    case '#schoolpitch':return {x:300.1,z:-522.3,d:120,yaw:.0104,p:.081,focus:3.37};
    case '#eastbridge':return {x:600.4,z:-832,d:43.3,yaw:Math.PI,p:.207,focus:5.06};
    // The lens faces the hanging sign. Land beside the painted divider.
    case '#westdrive':return {x:272.8,z:-747,d:13.8,yaw:-Math.PI/2,p:-.18,focus:4.12,
      fov:68,minHorizontalFov:59,walk:[259.2,-748.6,Math.PI/2]};
  }
}
