import {pavementProfile} from './pavement-profile.js';

// South edge of 鸿福路, between the kerb and the 青怡居 shelter panels.
// 海晴居 has a longer row of nose-in cars opposite the six garden walks.
const shelter=pavementProfile([[0,5],[126,5],[131,4.23],[136,4.23],[141,5]],.035);
const gardens=pavementProfile([[0,5],[89,5],[96,4.55],[125,4.55],[132,5]],.035);
const straight={offset:5,mix:1,turn:.035};
export function westApproachWalk(i,d,side){
  if(side>0)return straight;
  return i===67?shelter(d):gardens(d);
}
