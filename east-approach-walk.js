import {pavementProfile} from './pavement-profile.js';

const link={offset:5,mix:1,turn:.035};
const east={offset:5.5,mix:1,turn:.035};
// 福宁路 west pavement. Pass the outer objects on the kerb side but
// use the opening behind the obstruction at the school approach.
const west=pavementProfile([[0,5.5],[30,5.5],[34,5.16],[37,5.16],[41,5.5],
  [86,5.5],[92,6.64],[94,6.64],[98,5.74],[101,5.5],
  [163,5.5],[167,5.16],[171,5.16],[175,5.5]],.035);
export function eastApproachWalk(i,d,side){
  if(i===268)return link;
  if(i===705)return side>0?west(d):east;
}
