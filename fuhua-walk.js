import {pavementProfile} from './pavement-profile.js';

// Stations from the north end on 福华路. Pass between the raised beds
// and the kerb, leaving the open zebra landing clear of the palm rows.
const west=pavementProfile([[0,5],[89,5],[96,7.27],[176,7.27],[179,7.07],[186,5.35],[189,5]],.035);
const east=pavementProfile([[0,5],[82,5],[91,9.55],[101,9.55],[104,10.87],
  [144.25,10.87],[146,12.34],[150,12.34],[152.35,10.87],[176,10.87],[179,10.35],[186,5.9],[189,5]],.035);
export const fuhuaWalk=(d,side)=>side>0?west(d):east(d);

// End the walk before the signal island blocks the east verge.
export const atRefuge=(i,d,side)=>i===245&&side<0&&d<105;
