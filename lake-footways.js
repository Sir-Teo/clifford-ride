import {pavementProfile} from './pavement-profile.js';
import {westBayWalk} from './lake-grid.js';

// Stations are measured along each road from its first mapped point.
// Return to the normal pavement between planting beds and parked bays.
function footway(runs,base=5.75){
  const points=[];
  for(const [a,b,offset] of runs)points.push([a-3,base],[a,offset],[b,offset],[b+3,base]);
  return pavementProfile(points,.035);
}

const southInner=footway([[38,49,5.17],[97,101,5.32],[108,113,4.54],
  [200,215,4.08],[494,498,5.32],[554,559,5.32]]);
const southOuter=footway([[4,7,4.65],[210,214,5.3],[258,267,4.48],
  [315,318,5.3],[366,378,4.02],[420,425,5.32]]);
// From the bend to the roundabout people use the worn walk in the park.
// Offsets follow `inner` in lake-bend-plan.js and `walk` in lake-drive-plan.js.
const northInner=pavementProfile([[35,5.75],[38,5.36],[43,5.36],[46,5.75],[120,5.75],[123,5.18],[128,5.18],[131,5.75],[165,5.75],[168,5.32],[172,5.32],[175,5.75],
  [200,5.75],[262,10.44],[335,10.42],[336,10.62],[337,10.3],[340,9.09],[346,8.8],[349,8.13],[358,8.08],[361,8.55],[369,7.27],[380,6.89],[413,7.45],[422,9.55],[428,12.13],[443,12.18],[452,9.92],
  [462,8.57],[484,7.81],[495,6.74],[505,6.94],[526,9.41],[541,9.74],[558,8.78],[569,8.01],[584,8.22],[605,9.99],[616,10.49],[621,11.59]],.035);
const northOuter=footway([[114,117,5.3],[289,294,5.32],[404,408,5.32],
  [449,453,4.87],[613,617,5.32]]);
const westOuter=footway([[34,38,5.32],[69,75,5.32],[87,91,5.34],[155,163,5.32],
  [213,217,5.32],[324,332,4.6],[359,364,5.32],[491,497,4.6]]);
const westInner=footway([[286,291,5.32]]);
const exitInner=footway([[250,265,3.53]],5);
const exitOuter=footway([[107,116,3.47],[149,162,4.19],[173,264,3.47]],5);

export function lakeFootway(r,d,side,z){
  switch(r.i){
    case 5:return side<0?southInner(d):southOuter(d);
    case 620:return side<0?northInner(d):northOuter(d);
    case 621:return side<0?westBayWalk(r,z)||westInner(d):westOuter(d);
    case 461:return side<0?exitInner(d):exitOuter(d);
  }
}
