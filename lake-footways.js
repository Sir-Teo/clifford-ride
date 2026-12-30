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
const northInner=footway([[38,43,5.36],[123,128,5.18],[168,172,5.32],[224,228,5.31],
  [341,347,5.16],[465,469,5.34],[540,544,5.32],[613,617,5.21]]);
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
