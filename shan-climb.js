// The last rise of road 13, between the third walk and the star plaza.
// Only the two shared rows may leave the 12 m terrain. The lower strip
// ends at the existing 三街 patch. The upper strip reaches under 五街.
import {refine} from './yiyun-basin.js';

export const plazaLevel=(u,v)=>23.57-.012*u+.019*v;
export function climbHeight(x,z,h){
  if(z<=49||z>=110||x<=-1318||x>=-1294)return h;
  // Ease the 14.4% approach into the 1.9% paved terrace over 4.5 m.
  const d=110-z,t=z<63.1?-1310.7-(z-45.6)*.2:-1314.2+(z-63.1)*1.3/41.7;
  const crown=.16*Math.max(0,Math.min(1,(z-49)/10,(89-z)/20));
  const level=plazaLevel(x+1313,z-120.7)-crown-.125*(d<4.5?d*d/9:d-2.25);
  const strength=Math.min(1,(x+1318)/1.5,(z-49)/12);
  // Hold the east verge and all three existing parking pads until the
  // last rear wheel clears the curve. Introduce the new crossfall gradually.
  const east=Math.min(3,Math.max(0,(z-69.5)/9));
  const lower=Math.min(1,Math.max(0,(-1312-x)/3+east));
  // Return to the existing garden against the two apartment rows.
  // The eastward walk meets the rise obliquely. Carry the adjustment
  // as far as its first straight, tapering to zero at the old grade.
  const court=Math.max(0,Math.min(1,(z-89)/12,(110-z)/3));
  const run=Math.min(1,Math.max(0,(-1306-x)/(-1306-t-3.6)));
  const climb=h+lower*run*(level-h);
  const shoulder=Math.max(0,(x+1310.5)/16.5);
  const far=20.45+(z-104)*.091;
  const walkway=level+shoulder*(far-level);
  return h+strength*(climb-h+court*(walkway-climb));
}

export function climbGrade(grid){
  return [
    refine(grid,-1318,44,9,17,climbHeight,[68]),
    refine(grid,-1318,68,17,25,climbHeight,[68,104])
  ];
}
