import {pavementProfile} from './pavement-profile.js';

// Setbacks from the survey centre. Keep inside the portal walls, then
// widen to pass the lamps along the checkpoint and the long outer bend.
const west=pavementProfile([[14,5.5],[37,5.5],[38,5.625],[318,5.625],
  [320,5.25],[410.5,5.25],[412,5.5],[619,5.625]],.035);
const east=pavementProfile([[14,5.75],[211,5.75],[212,5.625],[318,5.625],
  [320,5.25],[410.5,5.25],[413,5.75],[545,5.75],[546,5.625],[619,5.625]],.035);
// The opposite edge is occupied by angled parking. Follow the open
// side through the narrowing between 海晴居 and 康怡雅园.
const lane=pavementProfile([[0,6.18],[9,4.375],[757,4.375],[779,2.5],[852,2.5]],.035);
export const outerWalk=(i,d,side)=>i===474?lane(d):(side>0?west:east)(d);
export const onOuterWalk=(i,d)=>i===474?d>=6&&d<=849:d>=18&&d<=619;
