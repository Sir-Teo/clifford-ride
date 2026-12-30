import {circuit} from './campus-life.js';

// Separate paths between the planted strips. Leave the two car entrances
// open at all times, including during a sidestep around the player.
export function lakeviewSouthPeople(D,add){
  if(!D?.hujing)return;
  for(const [x,z,length,phase,top] of [
    [-48,861.38,60,23,'#428685'],[13,861.33,26,17,'#c25e3c'],[55,861.3,32,7,'#446789']
  ])add('southBayWalk',{...circuit(x,z,length,.32,1.04,phase),eastWest:true,day:true,lift:.093,dodge:.29},top,.96);
}
