import {refine} from './yiyun-basin.js';

// The Ninth Street walk runs between two pairs of apartment entrances.
// Distribute its 7.03 m drop over the path, easing out to the grade of
// the parking forecourt over the last nine metres. Keep both joins fixed.
export function ninthGrade(grid){
  return refine(grid,-1246,344,41,17,(x,z,h)=>{
    const d=x+1244,t=z-357;
    const strength=Math.min(1,(d+.5)/2.5,(46-d)/6,(8.5-Math.abs(t))/4.5);
    if(strength<=0)return h;
    const y=36.3625-.169*d+.005*Math.max(0,d-35)**2;
    const cross=.089-.073*Math.min(1,Math.max(0,d/7));
    return h+strength*(y+t*cross-h);
  });
}
