import {pavementProfile} from './pavement-profile.js';

const line=points=>pavementProfile(points,.035);
const straight={offset:5,mix:1,turn:.035};
const north=line([[0,5],[154,5],[160,4.35],[171,4.35],[176,5]]);
// Keep outside the parked cars, then return through the break before the trees.
const south=line([[0,5],[155,5],[159,6.55],[259,6.55],[269,10.65],[281.9,10.65],
  [286.8,5],[369,5],[374,3.6],[377,3.6],[385,4.3],[406,4.3],[412,5]]);
const hotel=line([[0,4.25],[6,3.42],[125,3.42],[133,5]]);
const west=line([[0,5],[43,5],[47,5.5],[51,5.5],[56,5],[106,5],[110,5.5],[114,5.5],[119,5],[171,5],[175,5.5],[177,5.5],[182,5],[336,5],[340,4.4],[343,4.4],[348,5]]);
const foodStreet=line([[0,5],[10,5],[14,4.18],[17,4.18],[22,5]]);
const opposite=line([[0,5],[63,5],[68,4.18],[71,4.18],[76,5]]);
export function officeWalk(i,d,side){
  switch(i){
    case 722:return hotel(d);
    case 724:return south(d);
    case 333:return north(d);
    case 282:return foodStreet(d);
    case 332:return side===1?west(d):opposite(d);
    case 437:case 439:case 723:return straight;
  }
}
