// 2022 northbound and southbound views on 福怡路. Paired frames on
// either side of each ridge are listed in docs/speed-humps.md.
import {at} from './road-surface.js';
import {laneMarks} from './road-markings.js';

const approaches=[
  [224,[
    [1513.5,-478.99,-673.89], // hospital exit
    [1402.5,-478.72,-562.89], // south of Hongfu
    [1231.5,-478.24,-391.90], // power corridor
    [1093.5,-477.85,-253.90]  // next opening, beyond the zebra
  ]],
  [649,[[244.5,-494.88,-628.54]]] // market frontage
];
export function fuyiTables(roads,crossings){
  const out=[],half=4;
  for(const [id,sites] of approaches){
    const r=roads[id];
    if(r?.n!=='福怡路'||r.one!==1||r.w!==9.4||r.c!==5)continue;
    const marks=laneMarks(r);
    for(const [d,X,Z] of sites){
      if(r.len<d+1.5||r.L.some(t=>Math.abs(d-t)<1.5))continue;
      const [x,z,tx,tz]=at(r,d);
      if(Math.hypot(x-X,z-Z)>.065||marks.some(([a,b])=>a<d+.95&&b>d-.95))continue;
      if(crossings.some(([a,b,R])=>Math.hypot(a-x,b-z)<=R+half+2))continue;
      const point=(u,v)=>[x+u*tx-v*tz,z+u*tz+v*tx];
      out.push({x,z,tx,tz,half,count:12,r,d,point,table:true,centred:true});
    }
  }
  return out;
}
