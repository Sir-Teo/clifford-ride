import {pavementProfile} from './pavement-profile.js';

// The east edge tapers between the wall and perpendicular parking.
// Step inside the first pole before the parked cars, then widen south.
const east=pavementProfile([[0,4.4],[11,4.4],[15,3.58],[17,3.58],[22,4.4],
  [55,4.4],[70,5]],.035);
const west={offset:5,mix:1,turn:.035};
export function westWallWalk(d,side){
  return side<0?east(d):west;
}
