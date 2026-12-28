// Only the nine residential outlines south of 康怡三街. The last east
// footprint is the short grille building, handled by kangyi-ends.js.
// The two corners and vertex count use the oriented, metre-scale ring.
import {firstRowHome} from './kangyi-first-plan.js';
import {northCourt} from './kangyi-north.js';
const row=[
  [961,24,-441.7,658.2,-439.5,658.2],[962,24,-418.4,657.8,-416.1,657.8],
  [998,20,-380.6,669.7,-403.2,670],[991,20,-348.4,669.4,-376.5,669.7],
  [997,12,-321.9,669.7,-342.8,670],[994,12,-278.9,669.4,-299.8,669.6],
  [995,20,-249.1,669.3,-271.7,669.6],[996,20,-220.7,668.9,-243.3,669.2],
  [965,24,-206.7,657,-204.4,657]
];
export function thirdHome(i,p){
  if(i!==490)return;
  return row.find(([,n,x,z,X,Z])=>n===p.length&&p[0][0]===x&&p[0][1]===z&&
    p.at(-1)[0]===X&&p.at(-1)[1]===Z)?.[0];
}

export function thirdThreshold(p,edge){
  const a=p[0],b=p[23];
  return edge===23&&p.length===24&&a[1]===b[1]&&a[1]-p[1][1]>3.85&&p[22][1]===p[1][1]&&
    p[1][0]===a[0]&&p[22][0]===b[0]&&b[0]-a[0]>2.19&&b[0]-a[0]<2.31;
}

// On the recessed stairs the iron returns meet the ends of the
// projecting wings. On the others let each half follow its own wall.
export function gardenFront(p,e){
  const {x,z,nx,nz,bay,width,depth,edge}=e;
  if(e.inset){
    // At the eastern end of First Street the short diagonal sill
    // differs from the 14 m line between the projecting wings. Keep
    // the gate centred on the path, then follow the outer wall.
    if(edge===0&&firstRowHome(494,p)>=953){
      const u=p[3][0]-p[22][0],v=p[3][1]-p[22][1],L=Math.hypot(u,v);
      const gap=((p[2][1]+p[23][1])/2-z)/nz,X=x+gap*nx;
      return {...e,x:X,z:z+gap*nz,dx:u/L,dz:v/L,nx:-v/L,nz:u/L,depth:depth-gap,
        sides:[p[22][0]-X-.26,X-p[3][0]-.26],probe:1.62};
    }
    const gap=Math.abs(z-p[(edge+2)%24][1]);
    return {...e,x:x+gap*nx,z:z+gap*nz,depth:depth-gap,
      sides:[Math.abs(p[(edge+22)%24][0]-x)-.26,Math.abs(x-p[(edge+3)%24][0])-.26]};
  }
  const l=(bay+.5)*width,a=p[edge],b=p[(edge+1)%p.length];
  return {...e,sides:[l-.25,Math.hypot(b[0]-a[0],b[1]-a[1])-l-.25]};
}

// Sight line through the notched ends on either side of 青怡路.
// Stack widths, appliance heights and louvre pitch are estimates.
export function thirdServices(L,hi,{band,face,trim}){
  const seal=[.25,.262,.239],glass=[.072,.181,.149],light=[.832,.814,.737];
  for(const u of [.094,L-.094])band(u-.044,u+.044,hi-.31,hi+18.72,.166,light);
  for(let f=0;f<6;f++){
    const y=hi+3.1*f;
    band(.27,1.464,y+.781,y+2.524,.08,trim);
    face(.348,1.386,y+.879,y+2.447,.106,glass);
    face(.854,.901,y+.878,y+2.447,.147,seal);
    band(.223,1.536,y+.726,y+.826,.231,trim);
    if(f<3){
      for(let k=0;k<8;k++)face(.31+k*.149,.33+k*.149,y+.814,y+2.48,.222,seal);
      for(const h of [.944,2.11,2.405])face(.30,1.43,y+h,y+h+.03,.227,seal);
    }
    const s=L-1.094,a=y+(f===1?1.48:.996);
    band(s-.042,s+.809,a-.1,a,.491,seal);
    band(s,s+.77,a,a+.593,.418,light);
    for(let j=0;j<7;j++)face(s+.05,s+.546,a+.056+.069*j,a+.091+.069*j,.433,seal);
  }
}

const gates=[-440.60,-417.25,-392.09,-360.93,-330.84,-291.34,-260.69,-232.24,-205.55];
export const kangyiOpening=(x,z)=>z>649.64&&z<652.36&&gates.some(g=>Math.abs(x-g)<1.34);

// Recreate the garden edges either side of the service recess in both
// renderers. The west and east rows face each other across 青怡路.
export function serviceFront(p){
  if(p.length!==12)return;
  const id=thirdHome(490,p)||northCourt(489,p);
  const sign=id===997||id===990?1:id===994||id===986?-1:0;
  if(!sign)return;
  const [a,b]=sign>0?[p[0],p[5]]:id===986?[p[7],p[0]]:[p[6],p[11]],z=(a[1]+b[1])/2;
  const x=(a[0]+b[0])/2,w=Math.abs(a[1]-b[1])/2-.19;
  return {x,z,dx:0,dz:-sign,nx:sign,nz:0,sides:[w,w],width:w,bay:0,depth:2.49};
}
