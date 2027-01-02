// The school plinth and 学院路 currently meet in a single 12 m grid cell.
// Ease the climb across the entrance forecourt without moving the through
// road's axis, either classroom wing or the circular lawn. The vertical
// profile is an estimate. The circles put the gate about half a metre
// above the road. See docs/academy-entrance.md.
import {gateLoop} from './academy-entrance-plan.js';
export function academyDriveGrade(data,{step,nx,H},bounds){
  if(!data.academy||step!==12||nx!==392||bounds[0]!==-2350||bounds[2]!==-1900||
    data.roads?.[192]?.[5]?.join()!=='2404,-5903,2383,3699'||
    data.roads[409]?.[5]?.join()!==gateLoop.flat().map(v=>Math.round(v*10)).join())return false;
  const at=(x,z)=>((z+1900)*nx+x+2350)/12;
  for(const [x,z,h] of [[254,-184,30.102],[266,-172,33.3],[254,-136,30.102],[266,-124,33.5]])
    if(!(Math.abs(H[at(x,z)]-h)<.002))return false;
  for(let z=-196;z<=-112;z+=12){
    const base=H[at(242,z)],rise=H[at(278,z)]-base;
    const blend=Math.min(1,(z+208)/24,(-100-z)/24);
    for(const [x,f] of [[254,.12],[266,.555]]){
      if(x===266&&z===-196)continue; // keep Upper Elementary’s western footing fixed
      const i=at(x,z);
      H[i]+=(base+f*rise-H[i])*blend;
    }
  }
  // Ease the two outer corners without moving the central walk.
  H[at(278,-172)]-=.55;H[at(278,-136)]-=.45;
  return true;
}

export {walkAxis,gateLanding} from './academy-entrance-plan.js';
