// At the east end of 1093 the planted fence separates the B garden
// from 福怡路. No public shortcut through the rail. See kornville-terrace.md.
import {kornvillePanel} from './kangyi-stone.js';
import {broadLeaves} from './kornville-north.js';
import {border} from './huoli-greens.js';
import {gardenPoint} from './kangyi-site.js';

const x0=-514.22,x1=-509.83,x2=-506.97,z0=379.19,z1=383.01,z2=387.5;
export function terracePlan(D,graded){
  if(!D.kornvilleEntry||D.kornvilleEntry.gardenBay||
    D.roads[1093]?.[5].slice(-2).join()!=='-5142,3811'||D.kangyi.sites[53]?.row!=='B')return D;
  const gardenBay=[-5084,3904,0],saloon=[-5084,3904,4,0];
  const paint=new Map(D.qiBays.paint);
  paint.set(saloon,{parkModel:0,c:[.279,.263,.241]});
  graded.add(gardenBay);
  return {...D,bays:[...D.bays,gardenBay],items:[...D.items,saloon],qiBays:{...D.qiBays,paint},
    kornvilleEntry:{...D.kornvilleEntry,gardenBay,saloon}};
}

export function terraceLift(x,z){
  if(x<x0||x>x2||z<z0||z>393.3||x<x1&&z>z1)return 0;
  // The plane under the car carries the 1:12 fall past the grid
  // kink at z=392. The last 1.3 m of terrain eases to 1:16.
  return .115+.015*Math.max(0,(x1-x)/(x1-x0))-Math.max(0,z-392)/48;
}

export function kornvilleTerrace(W){
  const {ground,buf,lin,solid,D}=W;
  // A short L return. Match the concrete of 1093, then touch the
  // unmarked parking pad at its north edge without laying over it.
  const b=buf('lane',x1,z1),top=[.8,.79,.76],edge=lin('#a79f90');
  const point=(x,z,h=0)=>[x,ground(x,z)+terraceLift(x,z)-h,z];
  const slab=(q,n,c)=>b.quad(...q,n,q.map(([u,,v])=>[u*.21,v*.21]),c);
  for(const [x,u] of [[x0,-514],[-514,x1],[x1,x2]])for(const [z,v] of
    [[z0,380],[380,381.1],[381.1,z1],[z1,384.91],[384.91,z2]]){
    if(z>=z1&&x<x1)continue;
    slab([point(x,z),point(u,z),point(u,v),point(x,v)],[0,1,0],top);
    if(u===x2)slab([point(u,z),point(u,v),point(u,v,.25),point(u,z,.25)],[1,0,0],edge);
    if(z>=z1)slab([point(x,z),point(x,v),point(x,v,.25),point(x,z,.25)],[-1,0,0],edge);
    if(z===z0)slab([point(x,z),point(u,z),point(u,z,.25),point(x,z,.25)],[0,0,-1],edge);
    if(v===z1&&u<=x1)slab([point(x,v),point(u,v),point(u,v,.25),point(x,v,.25)],[0,0,1],edge);
  }
  const s=D.kangyi.sites[53];
  solid(...gardenPoint(s,-s.width/2-.83,1.651),1.66,5.053,Math.atan2(s.fx,s.fz));
  const span=(402.065-381.55)/6;
  for(let i=1;i<=6;i++)kornvillePanel(W,-504.32,402.065-i*span,0,-span);
  border(W,[[-503.49,402.36],[-503.48,381.62]],.952,.448);
  border(W,[[-502.87,402.71],[-502.87,397.53]],.845,.547,[1.18,.286,.424]);
  for(let i=0;i<8;i++)broadLeaves(W,-503.463,401.98-i*2.828,i+13);
}
