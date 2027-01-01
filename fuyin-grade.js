// 福荫路 runs about a metre and a half below 学院路 and a full storey
// below the school's playing deck. The elevation tiles read the tree belt
// and the terrace roofs as a ridge there, which buried the deck's open
// east side. Camera heights along the May 2017 drive set the profile.
// See docs/school-back-north.md.
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
// Fall below the original tiles at the road, north to south.
const fall=[[-640,0],[-628,1.2],[-604,3.1],[-592,3.5],[-568,4.1],[-520,4.45],
  [-472,4.5],[-448,4.3],[-436,4.2],[-424,3.72],[-412,3.42],[-400,3.5],[-388,3.15],[-364,1.7],[-340,.35],[-328,0]];
export function fuyinDrop(x,z){
  let i=1;
  if(z<=fall[0][0]||z>=fall.at(-1)[0]||x<=362||x>=588)return 0;
  while(z>fall[i][0])i++;
  const [a,f]=fall[i-1],[b,g]=fall[i];
  const d=mix(f,g,(z-a)/(b-a));
  // The mall front returns to its level sooner than the houses.
  if(z< -610&&x>412)return d*clamp((530-x)/118);
  if(x>424)return d*(1-ease((x-424)/164));
  // The south courts and the walk below the deck keep their level. A
  // bank closes the last few metres under the slab.
  if(z>-418)return x>=404?d:0;
  // Saved views above the field measure from the ground beneath it.
  if(z>-578)return d*clamp((x-374)/12);
  // 鸿福路 stays level as far as the footbridge in the 2022 drive.
  return d*clamp((x-362)/42);
}
export function fuyinGrade(data,{step,nx,nz,H},bounds){
  if(step!==12||nx!==392||bounds[0]!==-2350||bounds[2]!==-1900||
    data.roads?.[9]?.[5]?.join()!=='4167,3703,4135,-5959')return false;
  for(let j=97;j<132;j++)for(let i=220;i<251;i++){
    const d=fuyinDrop(bounds[0]+i*12,bounds[2]+j*12);
    if(d)H[j*nx+i]-=d;
  }
  return true;
}
