// 山泉居三街, west side. Both rows of apartments open on other walks.
// Use the visible gaps at each drive to align the rear garden connection.
import {refine} from './yiyun-basin.js';

export const eastKerb=z=>-1188.9-(106.7-z)*1.3/144.4-2.73;
export const westKerb=z=>-1310.7-(z-45.6)*.2+2.73*Math.sqrt(1.04);
export const thirdPath=[
  [eastKerb(61.7),61.7],[-1293,61.7],[-1297,61.57],[-1300,61.24],
  [-1303,60.65],[-1305,60.42],[westKerb(60.21),60.21]
];
export function thirdGrade(grid){
  return refine(grid,-1306,44,81,17,(x,z,h)=>{
    const d=z-61.7;
    const k=Math.min(1,(x+1304)/8,(-1198-x)/6,(6-Math.abs(d))/3.5);
    return k>0?h+k*(grid(x,61.7)+.016*d-h):h;
  });
}
export function centre(x){
  for(let i=1;i<thirdPath.length;i++){
    const [u,v]=thirdPath[i];
    if(x<u)continue;
    const [a,b]=thirdPath[i-1];
    return b+(v-b)*(x-a)/(u-a);
  }
  return thirdPath.at(-1)[1];
}
export function half(x){
  const flare=Math.max(0,1+(x-eastKerb(61.7))/7.2);
  return 1.37+.74*flare*flare-.57*Math.min(1,Math.max(0,(-1293-x)/10));
}
export function thirdOpening(x,z){
  return Math.abs(x-eastKerb(z))<.45&&Math.abs(z-61.7)<2.13||
    Math.abs(x-westKerb(z))<.45&&Math.abs(z-60.21)<2.78;
}
export function thirdLift(x,z){
  if(z<57||z>64||x<westKerb(z)||x>eastKerb(z))return 0;
  const t=Math.abs(z-centre(x));
  if(x<=-1305&&t<2.76)return .113;
  return t<=half(x)?.16:0;
}
export function thirdBlocked({x,z,k,s=1}){
  if(k>2||x< -1314||x> -1188||z<52||z>68)return false;
  const r=k===2?s+.2:.4*s+.34;
  return (x< -1303&&Math.abs(z-60.3)<2.95+r)||
    (x> -1199&&z>55.6-r&&z<64+r);
}
