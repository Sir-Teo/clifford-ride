import {pavementProfile} from './pavement-profile.js';

// Road 6 runs east from the playing field. Thread the two western
// fixtures, then keep in front of the nose-in bays at 福怡路 and 青怡居.
const field=pavementProfile([
  [0,6.18],[22,6.18],[26,5.89],[33,5.89],[38,6.16],
  [83,6.16],[86,5.82],[93,5.82],[98,6.19],
  [188,6.19],[194,5.1],[214,5.1],[218,6.1],
  [261,6.1],[267,4.7],[503,4.7],[510,5.24]
],.035);

// The opposite parking strip starts farther east.
const south=pavementProfile([
  [0,6.08],[345,6.08],[351,4.7],[506,4.7],[514,5.69]
],.035);

export function luyiWestWalk(d,side){
  return side<0?field(d):south(d);
}
