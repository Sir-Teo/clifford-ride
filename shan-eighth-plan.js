import {refine} from './yiyun-basin.js';

// Eight Street courtyard between 5452 and 5458. The centre follows
// the disc still visible through the trees on the earlier aerials.
export const centre=[-1292.88,264],half=4.8;
const [x,z]=centre;
export const square=[x-half,z-half,x+half,z+half];
export const insideSquare=(X,Z,m=0)=>Math.abs(X-x)<=half+m+1e-7&&Math.abs(Z-z)<=half+m+1e-7;

export function eighthGrade(grid){
  return refine(grid,-1306,248,17,25,(u,v,y)=>{
    const a=u-x,b=v-z;
    const strength=Math.max(0,Math.min(1,(u+1306)/6,(-1282-u)/4,
      (v-254)/4.5,(278-v)/8,(12.6-Math.abs(a))/6.1,(14-Math.abs(b))/7.5));
    return y+strength*(27.78-.004*a+.017*b-y);
  });
}
