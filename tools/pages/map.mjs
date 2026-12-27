// Bake only what the WebGL-free planner draws or queries. Run after grading
// the terrain, adjusting streets and replacing surveyed building footprints.
import * as world from '../../world.js';
import {mapFootprints,layout} from '../../ride-charts.js';
import {mapPlaces} from '../../navigation.js';

export function snapshot(){
  const {D,box,terr:{nx,nz,step,H,edge}}=world;
  // Most heights are still multiples of 5 cm. Keep the original integers
  // plus the few floating-point overrides so grading survives exactly.
  const h=D.terrain.h, grades=[];
  for(let i=0;i<H.length;i++)if(H[i]!==Math.fround(h[i]/20))grades.push(i,H[i]);
  return {
    D:{water:D.water,breeze:{pools:D.breeze?.pools},huoli:{pools:D.huoli?.pools},
      mingwang:!!D.mingwang,oldYard:!!D.oldYard},
    pins:mapPlaces(D,world.roads),layout,footprints:mapFootprints(world),
    roads:world.roads.map(({L,len,...road})=>road),
    box,cause:D.cause,terrain:{nx,nz,step,h,grades,edge}
  };
}
