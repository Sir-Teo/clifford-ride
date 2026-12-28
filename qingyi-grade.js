// The 十街1栋 entry and the last paved section below the eastern bank.
// Interpolate the rise between existing foot and crest samples. Heights
// on the passage are estimates. See docs/qingyi-grade.md.
import {refine} from './yiyun-basin.js';
const mix=(a,b,k)=>a+(b-a)*Math.min(1,Math.max(0,k));

export function qingyiGrade(grid,D){
  const b=D?.buildings?.[454],p=b?.[4];
  // The saved map carries a flag from this source check.
  if(D&&(!D.qiTenth||b?.[3]!=='十街1栋'||p?.length!==40||p[0]!==-1739||
     p[1]!==-5420||p[2]!==-1973||p[3]!==-5418||D.terrain?.step!==12))return;
  if(Math.abs(grid(-178,-556)-15.15)>.001||Math.abs(grid(-190,-556)-10.4)>.001)return;
  return refine(grid,-214,-568,33,33,(x,z,h)=>{
    if(x<=-205||x>=-172||z<=-563.5||z>=-530.5)return h;
    // Hold the two outside rows on the previous terrain. Taper around
    // the easternmost corner of 3栋, including its garden return.
    const weight=Math.max((x+197.5)/3,(-542.5-z)/6);
    if(weight<=0)return h;
    const v=Math.max(-556,Math.min(-541,z));
    const fall=.024*(v+553.5)+.077*Math.max(0,v+550);
    const a=10.61+fall,b=11.88+fall,c=b+.027*6,d=c+.115*3;
    // A six-metre landing straddles the private path at x = −185.6.
    // Finish the remaining climb east of the lane, inside the trees.
    let y;
    if(x<=-199)y=mix(grid(-205,v),a,(x+205)/6);
    else if(x<=-188.5)y=mix(a,b,(x+199)/10.5);
    else if(x<=-182.5)y=mix(b,c,(x+188.5)/6);
    else if(x<=-179.5)y=mix(c,d,(x+182.5)/3);
    else y=mix(d,grid(-172,v),(x+179.5)/7.5);
    if(z< -556)y=mix(y,grid(x,-563.5),(-556-z)/7.5);
    if(z> -541)y=mix(y,grid(x,-530.5),(z+541)/10.5);
    return mix(h,y,weight);
  });
}
