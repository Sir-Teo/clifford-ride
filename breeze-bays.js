// Outer parallel row on the 迎风阁 bend. Follow the local kerb at
// each bay, keeping the back of the footway open. See docs/breeze-bays.md.
import {roads} from './world.js';
import {seg} from './navigation.js';
import {at} from './road-surface.js';

export function breezeBay(t){
  const {x,z}=t;
  if(t.k!==4||x< -1026||x> -914||z<229||z>438)return;
  const r=roads[14];
  if(r?.p.length!==21||r.p[0][0]!==-1109.4||r.w!==7.6)return;
  let best=2.94,d;
  for(let j=1;j<r.p.length;j++){
    const [m,,,u]=seg(x,z,r.p[j-1],r.p[j]);
    if(m<best){
      best=m;
      d=r.L[j-1]+u*(r.L[j]-r.L[j-1]);
    }
  }
  if(!(d>=109&&d<=420&&best>2.65))return;
  const [a,b,u,v]=at(r,d);
  if((z-b)*u-(x-a)*v<2.65)return;
  const offset=d>380&&d<390?3.36:3.32;
  t.x=a-v*offset;
  t.z=b+u*offset;
  t.s=Math.atan2(u,v);
}

// Keep the swept paths of coaches travelling in opposite directions apart
// through the last change of heading before the straight at the school.
export function breezeOffset(d,dir,bus,o){
  if(!bus)return o;
  const weight=Math.max(0,Math.min(1,(d-97)/13,(424-d)/13));
  return o+((dir===1?.56:2.53)-o)*weight;
}
