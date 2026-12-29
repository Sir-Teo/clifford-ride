// Looking south from the booth on 学院路. The parked rows are on the
// public carriageway beyond the canopy, east of the villa fence.
import {bendTrip} from './lakeside-ride.js';
import {xueyuanSite} from './school-approach.js';
export {xueyuanSite};
const smooth=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
const centre=z=>240.4-.4*(z+590.3)/194.5;
const heading=Math.atan2(-.4,194.5);
export const xueyuanSpeed=2.03;
export function xueyuanTrip(roads){
  const r=roads[192];
  if(!xueyuanSite(r))return null;
  return bendTrip(r,19,159,'Xueyuan Road · School garage','学院路 · 学校车库');
}
export function xueyuanView(d,remaining){
  const fence=smooth(1-Math.abs(d-46)/19);
  const school=smooth((30-remaining)/28);
  return {pan:-1.31*fence+1.48*school,tilt:.08+.104*school+.048*fence};
}

// A long bus clears the median before moving inwards. Reach the target
// before the front overhang gets alongside the first parked car.
export function carriageOffset(z,usual){
  if(z<=-514||z>=-435)return usual;
  return usual+(1.70-usual)*smooth((z+514)/6)*smooth((-435-z)/9);
}

const silver=[.49,.51,.53],pearl=[.82,.83,.81],ink=[.023,.026,.029],
  grey=[.135,.144,.16],blue=[.022,.071,.124],wine=[.21,.029,.026];
const west=[[-500.4,0,ink],[-494.2,2,pearl],[-488,5,silver],[-481.8,4,pearl],
  [-475.6,2,grey],[-469.4,0,wine],[-463.2,5,silver],[-457,2,pearl]];
const east=[[-498.9,5,pearl],[-492.3,4,silver],[-486.3,0,blue],[-477.3,2,ink],
  [-471.1,4,pearl],[-464.8,0,silver],[-458.9,2,grey]];
export function xueyuanCars(){
  return [west,east].flatMap((row,j)=>row.map(([z,parkModel,c],i)=>({
    x:centre(z)+(j?4.37:-4.37),z,k:4,parkModel,c,
    s:heading+(j||!i?Math.PI:0)
  })));
}

// Follow the grade with a folded top and a dark lower edge. The existing
// spaced shrubs give the hedge a leaf fringe. Keep the gate sightline open.
export function clippedHedges({ground,buf}){
  for(const [first,end] of [[-579,-541],[-514,-404]]){
    const slices=Math.ceil((end-first)/1.6);
    const profile=i=>{
      const z=first+i*(end-first)/slices,x=centre(z)-9.1,y=ground(x,z);
      // Cut down the last two spans to meet the low bed at booth 28.
      const fall=Math.max(0,z+407.2)*.29;
      const h=1.83-fall+.052*Math.sin(z*.7)+.042*Math.sin(i*4.6),r=.512+.028*Math.sin(i*7.9);
      return [[-r,-.18],[-r,.28],[-r,h-.15],[-r+.1,h],[r-.11,h],[r,h-.145],[r,.28],[r,-.18]]
        .map(([u,v])=>[x+u,y+v,z]);
    };
    const normals=[[-1,0,0],[-1,0,0],[-.83,.56,0],[0,1,0],[.8,.6,0],[1,0,0],[1,0,0]];
    const v=[0,.26,1.07,1.19,1.73,1.85,2.66,2.92];
    const cap=(p,dir)=>{
      const b=buf('hedge',p[0][0],p[0][2]);
      for(let j=0;j<3;j++){
        const q=[p[j],p[7-j],p[6-j],p[j+1]];
        if(dir<0)q.reverse();
        b.quad(...q,[0,0,dir],q.map(([x,y])=>[x*.6,y*.6]),[.72,.73,.62]);
      }
    };
    let a=profile(0);cap(a,-1);
    for(let i=1;i<=slices;i++){
      const p=profile(i),b=buf('hedge',a[0][0],a[0][2]);
      const u=a[0][2]*.59,U=p[0][2]*.59;
      for(let j=0;j<7;j++){
        const k=j+1,col=j===0||j===6?[.34,.35,.27]:j===3?[1.08,1.03,.82]:[.78,.74,.65];
        b.quad(a[j],p[j],p[k],a[k],normals[j],[[u,v[j]],[U,v[j]],[U,v[k]],[u,v[k]]],col);
      }
      a=p;
    }
    cap(a,1);
  }
}
