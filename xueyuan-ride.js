// Looking south from the booth on 学院路. The parked rows are on the
// public carriageway beyond the canopy, east of the villa fence.
import {looseStrip,tones} from './loose-planting.js';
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

// The parked row keeps to the kerb two metres beyond the old one and the
// school side parks off the carriageway, so nothing pushes traffic inwards.
// The booth island at the north gate lies east of the painted centre line.
// Northbound traffic swings out round it and southbound traffic keeps in.
export function carriageOffset(z,usual,dir=1){
  if(z<-543||z>-487)return usual;
  const reach=Math.min(smooth((z+543)/16),smooth((-487-z)/18));
  return usual+((dir>0?1.95:6.3)-usual)*reach;
}

const silver=[.49,.51,.53],pearl=[.82,.83,.81],ink=[.023,.026,.029],
  grey=[.135,.144,.16],blue=[.022,.071,.124],wine=[.21,.029,.026];
const west=[[-500.4,0,ink],[-494.2,2,pearl],[-488,5,silver],[-481.8,4,pearl],
  [-475.6,2,grey],[-469.4,0,wine],[-463.2,5,silver],[-457,2,pearl]];
export function xueyuanCars(){
  return west.map(([z,parkModel,c],i)=>({
    x:centre(z)-6.5,z,k:4,parkModel,c,s:heading+(i?0:Math.PI)
  }));
}

// Follow the grade with a folded top and a dark lower edge. The existing
// spaced shrubs give the hedge a leaf fringe. Keep the gate sightline open.
export function clippedHedges({ground,buf}){
  for(const [first,end] of [[-579,-541],[-514,-404]]){
    const slices=Math.ceil((end-first)/.85);
    const profile=i=>{
      const z=first+i*(end-first)/slices,x=centre(z)-9.1,y=ground(x,z);
      // Cut down the last two spans to meet the low bed at booth 28.
      const fall=Math.max(0,z+407.2)*.29;
      // Uncut shoots between trims, as in the 2022 view from the gate.
      const h=1.8-fall+.06*Math.sin(z*.7)+.05*Math.sin(z*2.9)+.045*Math.sin(z*6.1);
      const r=.47+.04*Math.sin(z*1.7)+.03*Math.sin(z*4.9),R=.47+.04*Math.sin(z*2.1+2)+.03*Math.sin(z*5.3+1);
      const m=.07*Math.sin(z*3.3),n=.07*Math.sin(z*2.7+3);
      return [[-r+.07,-.18],[-r-.02,.5+m],[-r,h-.19+m],[-r+.15,h-.02],[R-.15,h],[R,h-.19+n],[R+.02,.5+n],[R-.07,-.18]]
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
      const warp=z=>z*.59+.2*Math.sin(z*.9)+.12*Math.sin(z*2.2),u=warp(a[0][2]),U=warp(p[0][2]);
      const t=z=>.9+.13*Math.sin(z*.83)+.1*Math.sin(z*2.6),f=t(a[0][2]),F=t(p[0][2]);
      for(let j=0;j<7;j++){
        const k=j+1,col=j===0||j===6?[.34,.35,.27]:j===3?[.94,.95,.6]:[.71,.72,.5];
        b.quad(a[j],p[j],p[k],a[k],normals[j],[[u,v[j]],[U,v[j]],[U,v[k]],[u,v[k]]],col,undefined,
          [f*(1-.13*(j%3)),F*(1-.13*(j%3)),F,f]);
      }
      a=p;
    }
    cap(a,1);
  }
}

// Loose sprays along both shoulders hide the straight edge of the cut.
export function hedgeTops(W){
  for(const [first,end] of [[-578.4,-541.6],[-513.4,-408]])for(let z=first;z<end;z+=18){
    const l=Math.min(18,end-z),at=t=>{const x=centre(z+t)-9.1;return [x,W.ground(x,z+t)+1.5,z+t]};
    for(const side of [-1,1])
      looseStrip(W,at,l,[side,0],{h:.52,w:.48,tone:side>0?tones.lime:tones.weed,seed:Math.round(z)+side+900});
  }
}
