import {pavementProfile} from './pavement-profile.js';

// 湖景一街 runs west from 湖景路. Clear the hatched corner before
// stepping out onto the pavement by the north garden walls.
const north=pavementProfile([
  [0,3.02],[7.6,3.02],[13,5.22],[144,5.22],[149,5.55],
  [342,5.55],[347,5.17],[350,5.17],[355,5.55],
  [416,5.55],[421,5.17],[424,5.17],[429,5.55]
],.035);
// Stay along the open ends of the parking bays, leaving both gaps
// free for vehicles entering the apron south of the terraces.
const south=pavementProfile([
  [0,5.55],[40,5.55],[47,4.16],[197,4.16],[204,5.55],
  [283,5.55],[287,5.17],[290,5.17],[294,5.55],
  [477,5.55],[481,5.17],[485,5.17],[489,5.55],
  [520,5.55],[525,7.35],[576,7.35],[582,5.17]
],.035);
export const hujingWalk=(d,side)=>side>0?north(d):south(d);

// At the divided avenue the north walk turns away from the junction
// on both sides. Only the south pavement continues past both mouths.
export const avenueCorners=[[647,233.93,17,5.53,1,1],[647,272.808,18,710.733,-1,1]];
export function onAvenueArm(i,d,side){
  if(i===18)return d<=avenueCorners[1][3];
  if(i===17)return d>=avenueCorners[0][3];
  return i!==647||d>=5.01&&(side<0||d<=avenueCorners[0][1]||d>=avenueCorners[1][1]);
}
