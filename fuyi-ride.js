// The one-way carriageway beside the two retail footprints. Stay on
// the mapped way and pass through its intermediate nodes, even where
// the bend in the street is barely perceptible.
import {at,ground} from './world.js';
import {itinerary} from './routing.js';

const start=123,end=401;
export const fuyiSpeed=2.09;
export function fuyiTrip(roads){
  const r=roads[649];
  if(r?.n!=='福怡路'||r.c!==5||r.one!==1||r.w!==9.4||
    r.p?.slice(8,13).flat().join()!=='-495.2,-752.4,-495.1,-707.7,-495,-678.9,-494.8,-594,-493.5,-129.6'||
    !(r.L?.[8]<start&&r.L[9]>start&&r.L[11]<end&&r.L[12]>end))return null;
  const nodes=[start,...r.L.slice(9,12),end];
  const legs=nodes.slice(1).map((end,i)=>({r,start:nodes[i],end}));
  const [x,z]=at(r,start),[X,Z]=at(r,end);
  return itinerary(legs,{x,z},{x:X,z:Z,en:'Fuyi Road · Shops opposite the hospital',zh:'福怡路 · 医院对面商铺'});
}

// Look up under the awnings, easing back towards the road where the
// street wall steps away from the pavement at the second building.
const looks=[
  [0,.74,.24],[18,1.38,.214],[39,.83,.18],[62,1.42,.219],
  [99,.75,.19],[127,1.26,.294],[150,.87,.21],[170,.235,.145],
  [192,.88,.196],[223,1.35,.195],[249,.83,.174],[275,1.417,.19]
];
export function fuyiView(d){
  let i=1;
  while(i<looks.length-1&&d>looks[i][0])i++;
  const [a,u,v]=looks[i-1],[b,U,V]=looks[i];
  const t=Math.min(1,Math.max(0,(d-a)/(b-a))),s=t*t*(3-2*t);
  return {pan:-u-(U-u)*s,tilt:v+(V-v)*s};
}

export function fuyiLook(hash){
  // Stand in the southbound lane beside the speed table and the
  // northern hospital drive. Resolve the eye on the road, not the
  // sloping pavement under the shops.
  const across=(x,z,yaw,p,d)=>{
    const X=x-Math.sin(yaw)*Math.cos(p)*d,Z=z-Math.cos(yaw)*Math.cos(p)*d;
    return {x:X,z:Z,yaw,p,d,focus:ground(x,z)+2.32-ground(X,Z)-Math.sin(p)*d,
      fov:58,minHorizontalFov:86};
  };
  switch(hash){
    case '#fuyimarket':return across(-493.94,-691.54,1.7,.067,11);
    case '#fuyidrive':return across(-495.09,-705.41,1.41,.04,10);
    case '#baodao':return across(-495.1,-731.65,1.235,.019,11);
    case '#fuyishops':return {x:-508.2,z:-522,d:19,yaw:1.9,p:-.085,focus:4.1};
  }
}
