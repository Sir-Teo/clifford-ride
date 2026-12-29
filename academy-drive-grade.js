// The school plinth and 学院路 currently meet in a single 12 m grid cell.
// Ease the climb across the entrance forecourt without moving the through
// road's axis, either classroom wing or the circular lawn. The vertical
// profile is an estimate. See docs/academy-entrance.md.
export function academyDriveGrade(data,{step,nx,H},bounds){
  if(!data.academy||step!==12||nx!==392||bounds[0]!==-2350||bounds[2]!==-1900||
    data.roads?.[192]?.[5]?.join()!=='2404,-5903,2383,3699'||
    data.roads[409]?.[5]?.join()!=='2394,-1281,2656,-1302,2740,-1325,2779,-1380,2781,-1629,2754,-1696,2703,-1749,2647,-1788,2573,-1800,2395,-1804')return false;
  const at=(x,z)=>((z+1900)*nx+x+2350)/12;
  for(const [x,z,h] of [[254,-184,30.102],[266,-172,33.3],[254,-136,30.102],[266,-124,33.5]])
    if(!(Math.abs(H[at(x,z)]-h)<.002))return false;
  for(let z=-196;z<=-112;z+=12){
    const base=H[at(242,z)],rise=H[at(278,z)]-base;
    const blend=Math.min(1,(z+208)/24,(-100-z)/24);
    for(const [x,f] of [[254,.25],[266,.665]]){
      if(x===266&&z===-196)continue; // keep Upper Elementary’s western footing fixed
      const i=at(x,z);
      H[i]+=(base+f*rise-H[i])*blend;
    }
  }
  // Ease the two outer corners without moving the central walk.
  for(const z of [-172,-136])H[at(278,z)]-=.36;
  return true;
}

export const walkAxis=x=>-154.45+1.95*(x-251.5)/24.88;
// The open grass blocks give way to a wider tiled landing under the gate.
export const gateLanding={x:250.48,end:254.16,z:-154.45,half:3.86};
