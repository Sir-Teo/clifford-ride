// Five parked vehicles beside the inside pavement of 祈福天湖路.
// Preserve the order of the fleet and leave the walking line open.
const bays=[[1248.7,-22.5],[1224.4,-14.6],[1204.9,-14.9],[1198.8,-15.9],[1186.3,-20.2]];
export function tianhuCurveBay(t){
  if(t.k!==4||t.x<1186||t.x>1249||t.z> -14||t.z< -23)return;
  if(!bays.some(([x,z])=>x===t.x&&z===t.z))return;
  // The two stalls nearest station 419 have different verge depths.
  const shift=t.x===1204.9?.59:t.x===1198.8?.47:.44;
  t.x-=Math.cos(t.s)*shift;
  t.z+=Math.sin(t.s)*shift;
}

function bend(d,a,b){
  const t=Math.max(0,Math.min(1,(d-a)/9,(b-d)/9));
  return t*t*(3-2*t);
}

export function tianhuCurveOffset(d,dir,bus,o){
  if(!bus)return o;
  if(d<64)return dir<0?o+.27*bend(d,26,64):o;
  return o+(dir<0?.18:.10)*bend(d,348,448)+(dir<0?.075*bend(d,403,434):0);
}
