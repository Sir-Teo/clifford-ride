import {at} from './road-surface.js';
import {laneMarks} from './road-markings.js';

// The 2022 panoramas show yellow paired teeth on both carriageways
// of the avenue and on the west arm of Hongfu. One table is visible
// in 2019 inside the hospital. Fit each to a clear three-metre cell.
const sites=[
  [67,7.6,[[28.5,-200.90,-591.71],[124.5,-296.89,-591.5],[169.5,-341.89,-591.56]]],
  [318,9,[[106.5,-135.12,-744.4]]],
  [327,9,[[136.5,-153.78,-749.4]]],
  [612,5.5,[[103.5,-301.53,-666.6]]],
  // Black/yellow rubber strips at both ends of the curved-roof controls
  // beside 急救中心, and just outside the single cover by the service wing.
  [613,5.5,[[49.5,-456.78,-726.66],[70.5,-455.99,-747.56]],true],
  [609,5.5,[[25.5,-469.5,-678.7]],true]
];
export function hospitalTables(roads,crossings){
  const out=[];
  for(const [id,w,stations,rubber] of sites){
    const r=roads[id];
    if(r?.w!==w||r.n!==''||Boolean(r.one)!==(id===318||id===327))continue;
    const marks=laneMarks(r),half=rubber?2:w/2-.7;
    for(const [d,X,Z] of stations){
      if(r.len<d+1.5||r.L.some(t=>Math.abs(t-d)<1.5))continue;
      const [x,z,tx,tz]=at(r,d);
      if(Math.hypot(X-x,Z-z)>.06||marks.some(([a,b])=>a<d+.96&&b>d-.96))continue;
      if(crossings.some(([a,b,R])=>Math.hypot(a-x,b-z)<=R+half+2))continue;
      const point=(u,v)=>[x+tx*u-tz*v,z+tz*u+tx*v];
      out.push({r,x,z,tx,tz,half,d,point,count:rubber?8:Math.round(half*3.36),table:!rubber});
    }
  }
  return out;
}
export const onWardTable=(x,z)=>x> -300&&x< -296&&Math.abs(z+666.6)<3.87;
