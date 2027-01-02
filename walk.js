// Foot contact measured from the packed figures by tools/folk/gait.mjs. For
// each interval a figure's record stores the planted sole's backward travel and
// its starting height in millimetres. tests/folk.test.mjs measures them again.
export function profile(travel,height){
  const distance=[0];
  for(const mm of travel)distance.push(distance.at(-1)+mm);
  return {distance,height,stride:distance.at(-1)/1000};
}

// Find the two skinning frames bracketing the distance walked. Interpolate
// the sole height with the same blend as the GPU, including at the seam.
export function walkFrame(profile,phase,start){
  const {distance,height}=profile,n=height.length;
  const mm=(phase%1)*distance[n];
  let lo=0,hi=n;
  while(hi-lo>1){
    const mid=(lo+hi)>>1;
    if(distance[mid]<=mm)lo=mid;
    else hi=mid;
  }
  const t=(mm-distance[lo])/(distance[hi]-distance[lo]);
  const sole=height[lo]+(height[hi%n]-height[lo])*t;
  return [start+lo,start+hi,t,sole/1000];
}
