// Terrace the paired tracks of 海晴六街 between rows E and F.
// Preserve the climb west and the join to the wider estate drive.
import {sixthLine} from './haiqing-sixth-plan.js';
import {refine} from './yiyun-basin.js';
import {seg} from './navigation.js';

export function sixthGrade(grid,D){
  if(D&&(!D.haiqingSixth||D.terrain?.step!==12||D.roads?.[460]?.join()!=='10,1.5,0,0,,-7846,3084,-8814,3100'))return;
  if(Math.abs(grid(-874,308)-22.25)>.001||Math.abs(grid(-802,308)-17)>.001)return;
  // Extend the final tangent through the taper so the last metre of
  // the path retains the approach slope. The mapped line ends as before.
  const [a,b]=sixthLine.at(-2),[c,e]=sixthLine.at(-1);
  const axis=[...sixthLine,[-886,e+(-886-c)*(b-e)/(a-c)]];
  function landing(x,z,h){
    const gap=Math.min(seg(x,z,[-789.8,277],[-789.6,301.3])[0],seg(x,z,[-789.6,301.3],[-781.9,311.7])[0]);
    let d=Infinity,u,v;
    for(let i=1;i<axis.length;i++){
      const [l,X,Z]=seg(x,z,axis[i-1],axis[i]);
      if(l<d){d=l;u=X;v=Z}
    }
    // Leave both parking rows and the north wall of the white annex
    // on the original terrain. Ease into the slope of the crossing.
    const north=x<=-809.5?(z-303.5)/3:(z-299)/3;
    const west=Math.min((x+884.5)/3,Math.max((x+881.5)/1.5,(314-z)/1.5),
      Math.max((x+880)/3,(317-z)/3));
    const k=Math.min(1,west,north,(gap-6.1)/2.3,(8-d)/4.6,(320-z)/6);
    if(k<=0)return h;
    const target=grid(u,v)+Math.sign(z-v)*d*.023;
    return h+(target-h)*k;
  }
  return refine(grid,-886,296,65,17,(x,z,h)=>{
    // Spread the rise over the length of the three paved approaches,
    // returning to the old grade before the garden stairs.
    if(z<=311||x<=-874||x>=-800)return landing(x,z,h);
    const base=grid(x,311),level=landing(x,311,base);
    const k=Math.min(1,(x+874)/6,(-800-x)/3);
    const rise=(level-base)*(320-z)/9;
    return k===1?h+rise:(1-k)*landing(x,z,h)+k*(h+rise);
  });
}
