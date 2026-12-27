import {at} from './road-surface.js';

// Paired rows of yellow teeth north and south of the roundabout. The
// photographed edges are close to the zebra crossings. Fit each table
// within one complete, straight three-metre cell beside the paint.
export function gateTables(roads,crossings){
  const out=[];
  for(const [id,width,d,X,Z,n] of [
    [7,7.6,13.5,-154.95,-562.20,13],[8,10.6,601.5,-130.69,-560.07,19],
    [318,9,22.5,-135.18,-660.40,16],[327,9,226.5,-154.51,-659.41,16]
  ]){
    const r=roads[id];
    if(r?.w!==width||r.one!==1||r.c!==(id<10?5:4)||r.len<d+1.5)continue;
    const [x,z,tx,tz]=at(r,d),half=width/2-.7;
    if(Math.hypot(x-X,z-Z)>.09||r.L.some(l=>Math.abs(l-d)<1.5))continue;
    if(crossings.some(([a,b,R])=>{
      // On this same carriageway the zebra is 3.2 m long and the
      // table 1.88 m. Retain at least one metre of bare road between.
      if(Math.abs((b-z)*tx-(a-x)*tz)<.015&&Math.abs(R-width/2)<.01)
        return Math.abs((a-x)*tx+(b-z)*tz)<3.54;
      return Math.hypot(x-a,z-b)<=R+half+2;
    }))continue;
    const point=(u,v)=>[x+tx*u-tz*v,z+tz*u+tx*v];
    out.push({x,z,tx,tz,half,count:n,point,r,d,table:true});
  }
  return out;
}
