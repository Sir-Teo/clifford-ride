// Parking outside the 5座 and 6座 entrances. Positive t points
// towards the planted bank, opposite the grade sampler's n.
import {kerbFrame} from './kerb-frame.js';

export const axis=[[1261.5,383.5],[1268.3,393],[1276.9,400.9],[1286.9,406.9],[1336.8,424.3],
  [1343.3,427.3],[1379.4,448.2],[1384.9,450.1]];
export const frame=kerbFrame(axis,-223.45645374178648);
export const parkPoint=(s,t)=>frame.point(s,-t);
export function parkStation(x,z){
  if(x<1263||x>1384||z<389||z>453)return;
  const p=frame.station(x,z,-6.1,5);
  if(p)return [p[0],-p[1]];
}

export const parallelRows=[
  [235.52,251.85,[235.52,241.5,247.94,251.85]],
  [255.51,273.61,[255.51,261.05,266.68,272.1,273.61]],
  [275.37,316.72,[275.37,281.05,286.97,292.65,298.33,303.89,309.68,316.72]]
];

export const stepped=parallelRows.slice(1);
export const runs=stepped.map(([a,b])=>[a,...frame.spans.map(v=>v.s).filter(s=>s>a&&s<b),b]);
export const southCuts=runs.flatMap(row=>row.slice(1).map((s,i)=>{
  const u=row[i];
  return [parkPoint(u,2.42),parkPoint(s,2.42),parkPoint(s,5.164),parkPoint(u,5.164)];
}));
export function shoulderFloor(ground,s,t){
  return ground(...parkPoint(s,2.265))+.018*(t-2.265);
}
export function shoulderBed(x,z,ground){
  if(x<1278||x>1346||z<405||z>434)return;
  const q=parkStation(x,z);
  if(!q||q[1]<=2.265||q[1]>5.238||!stepped.some(([a,b])=>q[0]>=a&&q[0]<=b))return;
  return shoulderFloor(ground,...q);
}
