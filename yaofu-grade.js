// Road 567 runs southwest. The ground grid follows the ridge above
// what the two January 2021 image sequences show to be a through road.
import {clamp} from './road-surface.js';

export const northMouth=321,southMouth=410;
export function yaofuGrade(points,H,key){
  let station=0;
  const segments=points.slice(1,10).map(([X,Z],i)=>{
    const [x,z]=points[i],dx=X-x,dz=Z-z,len=Math.hypot(dx,dz),start=station;
    station+=len;
    return {x,z,dx,dz,len,start};
  });
  // Flatten only the cross-section occupied by the traffic and path.
  // Join both ends to the measured terrain. Keep the last grade
  // adjustment clear of the A-area junction paving on the inside bend.
  for(let x=962;x<=1118;x+=12)for(let z=-652;z<=-496;z+=12){
    let gap=24,d;
    for(const {x:a,z:b,dx,dz,len,start} of segments){
      const t=clamp(((x-a)*dx+(z-b)*dz)/(len*len),0,1);
      const off=Math.hypot(x-a-dx*t,z-b-dz*t);
      if(off<gap){gap=off;d=start+t*len}
    }
    if(!(d>213&&d<430))continue;
    const target=26.18+.102*(d-225)-.044*Math.max(0,d-380);
    const mix=Math.min(1,(d-213)/22,(24-gap)/9);
    const k=key(x,z);
    H[k]+=mix*(target-H[k]);
  }
}
