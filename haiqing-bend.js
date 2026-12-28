// An opening on the outside of the 457 bend. Follow the pair of pale
// runners to the west. The raised doors supply their own wheel heights.
import {bendLine} from './haiqing-bend-plan.js';
import {frondBed} from './haiqing-fronds.js';
import {wheelie} from './shan-walk-kit.js';

const apron=[[-801.2,145.14,148.38],[-799.5,145.33,149.16],[-797.62,146.25,151.36],
  [-794.37,146.53,151.36],[-792.43,147.44,151.38],[-791.23,147.61,149.87]];
const flare=[[-793.62,151.29,154.16],[-792.87,151.29,154.16],[-791.48,151.29,151.43]];
const pads=[apron,flare,[[-809.27,145.08,147.52],[-802.34,145.12,147.57],[-801.2,145.14,148.38]],
  [[-793.68,143.62,147.36],[-791.37,143.61,148.38],[-791.32,144.48,148.36],
   [-788.57,144.48,146.94],[-786.08,144.48,145.06]]];

export function haiqingBendLift(x,z){
  if(x< -908||x> -786||z<139||z>154.2)return 0;
  for(let i=1;i<bendLine.length;i++){
    const [X,Z]=bendLine[i];
    if(x>X)continue;
    const [a,b]=bendLine[i-1],k=(Z-b)/(X-a);
    if(x< -790.9&&Math.abs(z-b-(x-a)*k)<2.026*Math.hypot(1,k))return .106;
    break;
  }
  if(x< -810)return 0;
  for(const p of pads)for(let i=1;i<p.length;i++){
    const [a,b,c]=p[i-1],[u,v,w]=p[i];
    if(x<a||x>u)continue;
    const t=(x-a)/(u-a);
    if(z>=b+(v-b)*t&&z<=c+(w-c)*t)return .094;
  }
  return 0;
}

function pavers({ground,buf,mats,lin}){
  const stone=buf('pave',-797,147),lawn=mats.haiqingLawn&&buf('haiqingLawn',-797,147);
  const uv=([x,,z])=>[x*.56,z*.56],cream=lin('#dcc6a6');
  for(const strip of pads)for(let i=1;i<strip.length;i++){
    const [a,b,c]=strip[i-1],[u,v,w]=strip[i];
    const n=Math.ceil(u-a),h=strip===apron?.094:strip===flare?.088:.091;
    const p=(t,d)=>{
      const x=a+(u-a)*t,z=(1-t)*(b+(c-b)*d)+t*(v+(w-v)*d);
      return [x,ground(x,z)+h,z];
    };
    for(let j=0;j<n;j++){
      const q=[p(j/n,0),p(j/n,1),p((j+1)/n,1),p((j+1)/n,0)];
      stone.quad(...q,[0,1,0],q.map(uv),cream);
      if(lawn&&strip!==flare){
        // Register the grid in world space, including across triangular
        // corners. Keep clear of the template’s white stall markings.
        const [X,,Z]=q[0],u=.1875+(4.8*X-Math.floor(4.8*X))/16;
        const v=.059+(4.2*Z-Math.floor(4.2*Z))/28;
        const uv=q.map(([x,,z])=>[u+(x-X)*.3,v+(z-Z)*.15]);
        lawn.quad(...q,[0,1,0],uv,[1.58,1.64,1.36]);
      }
    }
  }
}

// A pair of steel pins mark the path. The adjacent cone has a navy
// field with white bands. Its small text cannot be read.
function pins({box,cyl,ground,walls}){
  for(const [x,z] of [[-795.12,148.16],[-793.37,145.31]]){
    const y=ground(x,z);
    cyl('metal',x,y-.063,z,.047,1.02,'#b1afa7',9);
    cyl('metal',x,y+.933,z,.049,.038,'#dcd9ca',9);
    walls.push([x,z-.048,x,z+.048]);
  }
  const x=-793.01,z=145.23,y=ground(x,z)+.095;
  box('plain',x,y,z,.414,.06,.414,'#242933',.37);
  for(let j=0;j<5;j++)
    cyl('plain',x,y+.06+.154*j,z,.189-.032*j,.154,j%2?'#eeece8':'#222d49',4,.157-.032*j);
  walls.push([x,z-.212,x,z+.212]);
}

function bins(W){
  const {ground,box,walls,V,beam,cyl}=W;
  for(const [i,key] of ['blue','blue','black','black'].entries()){
    const x=-797.84-.592*i,z=147.49-.208*i;
    wheelie({ground:(u,v)=>ground(u,v)+.095,box,walls},x,z,key,1,1.24);
  }
  const x=-797.45,z=147.65,y=ground(x,z)+.089;
  cyl('plain',x,y,z,.177,.24,'#e0dbce',7,.109);
  // Short twin grilles next to the corner lamp and a square cover at
  // the near end of the walk. Give the lid a recessed centre.
  for(const [a,b,n] of [[-785.89,145.32,8],[-786.25,145.64,8],[-791.62,148.12,10]]){
    const g=ground(a,b)+(n===10?.121:.157);
    box('metal',a,g-.044,b,.448,.043,.511,'#777267',.72);
    for(let j=0;j<n;j++){
      const d=(j-(n-1)/2)*.044;
      box('plain',a+.75*d,g,b-.66*d,.023,.012,.412,'#343331',.72);
    }
    if(n===10)box('metal',a,g+.006,b,.159,.008,.136,'#796f62',.72);
  }
  const a=-786.35,b=144.74,g=ground(a,b);
  cyl('metal',a,g-.117,b,.158,1.15,'#838483',10,.116);
  cyl('metal',a,g+1.025,b,.111,4.45,'#a6a7a2',10,.075);
  beam('metal',V(a,g+5.43,b),V(a+.16,g+5.72,b+.86),.11,.091,'#969592');
  box('metal',a+.16,g+5.659,b+.99,.248,.131,.533,'#747573');
  box('white',a+.16,g+5.621,b+1,.213,.041,.39,'#c2b9a4');
  W.canopyLamps?.push({x:a+.16,z:b+1,h:5.621});
  walls.push([a,b-.154,a,b+.154]);
}

const trees=[
  [-800.78,148.53,1.17],[-798.1,138.89,1.19],[-809.64,147.52,1.13],
  [-811.64,138.61,1.15],[-825.62,138.84,1.12],[-834.28,148.68,1.01],
  [-842.39,138.98,1.03],[-854.15,148.64,1.21],[-869.42,146.77,1.12],
  [-887.9,146.06,1.18],[-895.98,136.49,1.09]
];
export function haiqingBendGarden(W){
  pavers(W);
  pins(W);
  bins(W);
  const r=W.rng(47007),f=frondBed(W.buf('dquFoliage',-802,146),W.ground,r);
  for(const [x,z] of [[-793.34,143.32],[-793.89,142.92],[-798.95,149.92],
    [-800.28,149.56],[-801.7,149.1],[-802.61,148.47],[-807.38,148.41],[-811.51,147.39]])
    f(x,z,.52+.49*r(),.912);
  const c=[[.42,.037,.05],[.235,.115,.146],[.797,.772,.752],[.042,.045,.055],
    [.765,.773,.749],[.49,.43,.49],[.497,.084,.093]];
  const scooters=c.map((color,i)=>({k:5,x:-802.14-i*1.055,z:146.31+.124*Math.sin(i),s:2.84-.24*r(),c:color}));
  return scooters.concat(trees.map(([x,z,s])=>({x,z,k:0,s,crown:1,stretch:1.08,azimuth:1.64*r(),c:[.74,.89,.65]})));
}
