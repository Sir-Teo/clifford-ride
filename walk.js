// Foot contact measured from the three baked walk cycles. For each interval
// store the planted sole's backward travel and its starting height in mm.
// tests/walk.test.mjs derives these numbers from the packaged avatar meshes.
function profile(travel,height){
  const distance=[0];
  for(const mm of travel)distance.push(distance.at(-1)+mm);
  return {distance,height,stride:distance.at(-1)/1000};
}

const profiles=new Map([
  [1.373,profile(
    [61,61,61,62,65,68,69,59,62,61,61,61,59,58,58,57,59,75,82,64,66,65,65,63],
    [0,8,17,29,40,42,41,31,39,25,10,0,-3,1,11,24,36,45,48,39,40,25,15,3])],
  [1.109,profile(
    [48,47,49,52,59,62,63,57,53,52,52,52,54,55,54,53,51,50,49,44,42,41,41,41],
    [-1,6,13,19,24,27,31,29,26,21,13,5,2,5,11,17,22,24,26,30,27,22,15,7])],
  [.876,profile(
    [38,37,39,41,46,49,50,45,42,41,41,41,43,43,43,42,40,39,38,35,34,33,32,32],
    [1,6,11,15,19,22,26,26,23,18,11,6,3,5,10,15,19,21,23,27,24,20,14,8])]
]);

// Preserve the source timing for unknown clips, including replacement packs.
export function walkProfile(step,frames){
  const measured=profiles.get(step);
  return measured?.height.length===frames?measured:null;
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
