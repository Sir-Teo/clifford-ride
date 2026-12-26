// Take the eastern access road south, then turn west along the north
// carriageway of Hongfu Road. Both legs use surveyed road vertices.
import {at} from './world.js';
import {itinerary} from './routing.js';

export const mingwangSpeed=2.04;
const start=102,end=102;
export function mingwangTrip(roads){
  const east=roads[437],south=roads[568];
  if(east?.one!==0||south?.one!==1||east.w!==7.6||south.w!==9||south.n!=='鸿福路'||
     !(east.L?.[1]<start&&east.L[2]>start&&south.L?.[1]<end&&south.L[2]>end))return null;
  // Hash the prepared paths, including the inserted junction with road 616.
  const lines=[...east.p.slice(0,6),...south.p.slice(0,3)];
  if(lines.flat().reduce((h,x)=>Math.imul(h,31)+Math.round(x*10)|0,0)!==124608241)return null;
  const steps=[start,...east.L.slice(2,6)];
  const path=steps.slice(1).map((stop,i)=>({r:east,start:steps[i],end:stop}));
  path.push({r:south,start:0,end:south.L[1]},{r:south,start:south.L[1],end});
  const [x,z]=at(east,start),[X,Z]=at(south,end);
  return itinerary(path,{x,z},{x:X,z:Z,en:'Mingwang Tianxia · Hongfu Road',zh:'祈福·名望天下 · 鸿福路'});
}

// Distances from the start on the eastern approach, then distances remaining
// along Hongfu Road. Turn the head to the right, keeping the bike on course.
const approach=[
  [0,-.55,.33],[12,-1.48,.83],       // Tower 2
  [37,-.98,.59],[53,-1.25,.87],     // Tower 3
  [79,-.37,.23],[108,-1.32,.81],    // Tower 4
  [131,-.81,.3],[149,0,.16]
];
const frontage=[
  [0,-.77,.26],[8,-.62,.325],      // Street-level podium beside Tower 5
  [31,-.59,.84],[49,-1.425,.285],     // Look up, then back along the low link
  [71,-1.38,.31],[83,-.95,.32],[102,0,.16]
];
function look(keys,t){
  for(let i=1;i<keys.length;i++){
    const [a,p,h]=keys[i-1],[b,q,H]=keys[i];
    if(t>b&&i<keys.length-1)continue;
    const u=Math.max(0,Math.min(1,(t-a)/(b-a))),k=u*u*(3-2*u);
    return {pan:p+(q-p)*k,tilt:h+(H-h)*k};
  }
}
export function mingwangView(d,remaining){
  return remaining<end?look(frontage,remaining):look(approach,d);
}
