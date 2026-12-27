// The school corridor links forward sections of the actual street polylines.
// Distances on the itinerary and on the street are different at every turn.
import {at} from '../world.js';
import {seg,cruiseRoad} from '../navigation.js';

const same=(a,b)=>a[0]===b[0] && a[1]===b[1];
function distanceAtZ(r,z) {
  for(let i=1;i<r.p.length;i++){
    const a=r.p[i-1][1], b=r.p[i][1];
    if(a!==b && (z-a)*(z-b)<=0)return r.L[i-1]+(z-a)/(b-a)*(r.L[i]-r.L[i-1]);
  }
}

export function schoolRoute(roads) {
  // Identify each turn by its shared node, independent of import order.
  const nodes=[[-130.8,-578.4],[-111.5,-598.4],[165.1,-597.2],[240.4,-590.3]];
  const names=['祈福大道',null,null,'鸿福路','学院路'];
  const course=[], segments=[], turns=[];
  let length=0;
  for(let i=0;i<names.length;i++){
    const enter=nodes[i-1], exit=nodes[i];
    const options=[];
    for(const r of roads) {
      if(!cruiseRoad(r) || names[i] && r.n!==names[i])continue;
      const first=enter?r.L[r.p.findIndex(p=>same(p,enter))]:distanceAtZ(r,-529);
      const last=exit?r.L[r.p.findIndex(p=>same(p,exit))]:distanceAtZ(r,-156);
      if(first<last)options.push({r,first,last});
    }
    if(options.length!==1)return null;
    const {r,first,last}=options[0];
    if(i)turns.push(length);
    else course.push(at(r,first).slice(0,2));
    for(let j=1;j<r.p.length;j++){
      const d=Math.max(first,r.L[j-1]), end=Math.min(last,r.L[j]);
      if(d>=end)continue;
      const a=course.at(-1), b=at(r,end).slice(0,2);
      segments.push({a,b,r,d,from:length,to:length+end-d});
      course.push(b);
      length+=end-d;
    }
  }

  function project({x,z}) {
    let gap=Infinity, position=0;
    for(const s of segments) {
      const [distance,,,fraction]=seg(x,z,s.a,s.b);
      if(distance>=gap)continue;
      gap=distance;
      position=s.from+(s.to-s.from)*fraction;
    }
    return {position,gap};
  }
  function target(bike) {
    const next=project(bike).position+6;
    const s=segments.find(s=>s.to>next) || segments.at(-1);
    // Look beyond the stop line so that the bike does not turn back at arrival.
    return {r:s.r,d:s.d+next-s.from,dir:1};
  }
  return {course,length,turns,project,target};
}

// Reference path for street connectivity tests.
const startZ=-156, endZ=553;
export function lakeRoute(roads) {
  // Interpolate by north/south position, including any newly restored junctions.
  const street = (name,z) => roads.find(r => r.n===name && r.p[0][1]<z &&
    r.p.at(-1)[1]>z && r.p.every((p,i)=>!i || p[1]>r.p[i-1][1]));
  const school=street('学院路',startZ), lake=street('环湖西路',endZ);
  if(!school || !lake || school.p.at(-1).some((v,i)=>v!==lake.p[0][i]))return null;

  function target(z) {
    const r=z<lake.p[0][1]?school:lake;
    let k=1;
    while(k<r.p.length-1 && r.p[k][1]<z)k++;
    const a=r.p[k-1], b=r.p[k], t=(z-a[1])/(b[1]-a[1]);
    return {r,d:r.L[k-1]+t*(r.L[k]-r.L[k-1]),dir:1,x:a[0]+t*(b[0]-a[0])};
  }
  const start=target(startZ), finish=target(endZ);
  const course=[[start.x,startZ], ...school.p.filter(p=>p[1]>startZ),
    ...lake.p.slice(1).filter(p=>p[1]<endZ), [finish.x,endZ]];
  return {target,course};
}
