import {pavementProfile} from './pavement-profile.js';

// The parked cars reach the centre of the roadway.
// Both directions pass on the open side of each row.
export const lakeRuns={624:[[5,306]],538:[[5,329]],331:[[5,42.5]],630:[[5,96]]};
const lane={offset:2.25,turn:.025,mix:1,kerb:true};
const north=pavementProfile([[5,1.45],[9,1.45],[12,2.25]],.025);
const south=pavementProfile([[5,1.36],[9,1.36],[12,2.25],[19,2.25],[23,.72],[37,.72],[42,2.25]],.025);
export function lakeLane(i,d,side){
  if(i===630)return {...(side>0?north:south)(d),kerb:true};
  if(i===624||i===538||i===331)return lane;
}
