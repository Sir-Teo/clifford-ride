// 千色园 is the continuous wooded strip between two north-south roads.
// Keep the scene's planting order. Replacing or splicing the item array
// here would also change the random rotations of trees across town.
import {inQiansePlaza} from './qianse.js';

export function qianseGrove(items){
  const fringe=[],beds=[];
  for(const t of items){
    const {x,z,k}=t;
    if(k>2||x<105.3||x>134.4||z< -576||z> -120)continue;
    if(inQiansePlaza(x,z)){
      (k===2?beds:fringe).push(t);
      continue;
    }
    // The east edge leans 2.4 m east over the length of area 135.
    if(k!==0||x<107||x>132+2.4*(z+579.8)/662.5)continue;
    // Retain a lower edge by the lanes and the terrace entrances.
    const a=Math.sin(1.5*x+z*2.517);
    t.s=(x>130?1.31:1.52)+a*.153;
    t.crown=a<-.2?1:0;
  }
  // The medallion and open west crescent read clearly from above.
  // In both images taller foliage overhangs the east and south rim.
  const rim=[[126.6,-271.6],[132,-265.7],[131.8,-259.8],[131.1,-253.8],
    [130.6,-247.5],[124.2,-244.4],[114,-242.2],[108.5,-246.7]];
  const byZ=(a,b)=>a.z-b.z||a.x-b.x;
  fringe.sort(byZ).forEach((t,i)=>{
    const [x,z]=rim[i%rim.length];
    Object.assign(t,{x,z,s:1.13+.076*Math.cos(i*3.5)});
    if(!t.k)t.crown=i%2;
  });
  beds.sort(byZ).forEach((t,i)=>{
    const a=(i+.5)*1.47/beds.length+.22;
    t.x=120+11.36*Math.cos(a);
    t.z=-256.8+11.36*Math.sin(a);
  });
}
