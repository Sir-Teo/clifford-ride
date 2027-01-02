// Pergola gates on the south side of 福华二十五街, each side of the brick
// drive down to the lake road. From the street view of 2 May 2017.
// See docs/cqu-corners.md.
import {driveMirror} from './luyi-mirror.js';
import {cquSheet,disc} from './cqu-corners.js';
import {gardenIron} from './cqu-gardens.js';
import {clippedHedge} from './street-hedge.js';

const iron='#232523',stones=['#b9a49a','#ab958c','#c3b1a6','#a58f88','#b7a8a0'],joint='#e6e0d6';
const wave=(i,t)=>.055*Math.sin(t*3.1+i*2.3)+.03*Math.sin(t*7+i);

// Irregular pink and grey stones in white joints, on all four faces.
function crazy({buf,lin},x,z,y,w,h){
  const B=buf('plain',x,z),rows=7,n=4,uv=p=>p.map(([u,,v],i)=>[(i===1||i===2)?.2:0,i>1?.13:0]);
  for(let f=0;f<4;f++){
    const c=Math.cos(f*Math.PI/2),s=Math.sin(f*Math.PI/2);
    const at=(u,v,d=0)=>[x+c*u+s*(w/2+d),y+v,z-s*u+c*(w/2+d)],N=[s,0,c];
    const edge=(i,t)=>i<=0?0:i>=rows?h:h*i/rows+wave(i+f*5+x,t);
    for(let i=0;i<rows;i++){
      const cut=1+Math.floor((Math.sin(i*5.1+f*2.7+x)*.5+.5)*(n-1)),lean=.03*Math.sin(i*3+f);
      for(let k=0;k<n;k++){
        const t=k/n,T=(k+1)/n,p=[at((t-.5)*w,edge(i,t)),at((T-.5)*w,edge(i,T)),at((T-.5)*w,edge(i+1,T)),at((t-.5)*w,edge(i+1,t))];
        B.quad(...p,N,uv(p),lin(stones[(i*3+f+(k<cut?0:2))%5]));
        if(i)B.quad(at((t-.5)*w,edge(i,t)-.007,.003),at((T-.5)*w,edge(i,T)-.007,.003),
          at((T-.5)*w,edge(i,T)+.007,.003),at((t-.5)*w,edge(i,t)+.007,.003),N,uv(p),lin(joint));
      }
      const t=cut/n,u=(t-.5)*w,a=edge(i,t),b=edge(i+1,t);
      B.quad(at(u-.007+lean,a,.003),at(u+.007+lean,a,.003),at(u+.007-lean,b,.003),at(u-.007-lean,b,.003),N,uv([0,0,0,0].map(()=>[0,0,0])),lin(joint));
    }
  }
}
function lantern({box,pyr},x,y,z,dz){
  box('metal',x,y+.30,z,.035,.05,.19,iron);
  const Z=z+dz*.14;
  box('metal',x,y-.02,Z,.07,.05,.07,iron);
  box('white',x,y+.03,Z,.105,.2,.105,'#8f9a98');
  for(const u of [-1,1])for(const v of [-1,1])box('metal',x+u*.056,y+.02,Z+v*.056,.014,.22,.014,iron);
  pyr('metal',x,y+.235,Z,.19,.12,iron);
  box('metal',x,y+.34,Z,.018,.07,.018,iron);
}
function pier(W,x,z,lift){
  const {box,ground,solid}=W,y=ground(x,z)+lift,w=.62,top='#c6b49c';
  box('plain',x,y-.35,z,w+.1,.82,w+.1,'#b7a792');
  box('plain',x,y+.47,z,w+.05,.05,w+.05,top);
  crazy(W,x,z,y+.52,w,2.03);
  for(const [h,H,e] of [[2.55,.07,.04],[2.62,.09,.14],[2.71,.11,.26],[2.82,.05,.2]])box('plain',x,y+h,z,w+e,H,w+e,top);
  lantern(W,x,y+1.86,z-w/2,-1);
  solid(x,z,w+.1,w+.1);
}
// A bowed wicket of woven rods under a flat arch.
function wicket(W,x,X,z,lift){
  const {box,beam,V,ground,walls}=W,y=Math.max(ground(x,z),ground(X,z))+lift,w=X-x,m=(x+X)/2;
  const head=t=>2.12+.2*Math.sqrt(Math.max(0,1-(2*t-1)**2));
  for(const t of [x+.03,X-.03])box('metal',t,y+.05,z,.05,2.1,.05,iron);
  box('metal',m,y+.07,z,w,.05,.04,iron);
  let p;
  for(let i=0;i<=8;i++){
    const q=V(x+w*i/8,y+head(i/8),z);if(p)beam('metal',p,q,.045,.045,iron);p=q;
  }
  for(let i=1;i<7;i++){
    const at=h=>V(x+w*(i/7+.055*Math.sin(h*2.6+(i%2?0:2.2))),y+h,z);
    let a=at(.1);
    for(let k=1;k<=5;k++){const b=at(.1+(head(i/7)-.12)*k/5);beam('metal',a,b,.017,.017,iron);a=b}
  }
  box('metal',x+.09,y+1.02,z-.03,.05,.16,.05,'#8b7a48');
  walls.push([x,z,X,z]);
}
function fence(W,x,X,z,lift){
  const {box,buf,ground,walls,lin}=W,n=Math.max(1,Math.round(Math.abs(X-x)/2.6)),full=!!W.mats.cquIron;
  for(let i=0;i<n;i++){
    const a=x+(X-x)*i/n,b=x+(X-x)*(i+1)/n,A=ground(a,z)+lift,B=ground(b,z)+lift;
    box('plain',(a+b)/2,Math.min(A,B)-.3,z,Math.abs(b-a),.62,.2,'#beb3a2');
    const y=Math.min(A,B)+.32,u=Math.round(Math.abs(b-a)/.26);
    buf(full?'cquIron':'rail',a,z).quad([a,y,z],[b,y,z],[b,y+1.22,z],[a,y+1.22,z],[0,0,1],
      full?[[0,0],[u/2,0],[u/2,1],[0,1]]:[[0,0],[1.6,0],[1.6,1],[0,1]],lin(iron));
    for(const h of [.06,1.02])box('metal',(a+b)/2,y+h,z,Math.abs(b-a),.035,.035,iron);
    box('metal',b,y-.05,z,.05,1.3,.05,iron);
  }
  walls.push([x,z,X,z]);
}

export function fuhuaCourtGates(W){
  const {roads,box,beam,V,ground,walls}=W,r=roads[673],s=roads[683];
  if(!W.D.equ||r?.p.at(-1)?.[0]!==549.4||s?.n!=='福华二十五街')return [];
  const z=306.9,lift=.02,mid=549.35;
  for(const d of [-1,1]){
    const inner=mid+d*3.28,outer=mid+d*5.34,x=Math.min(inner,outer),X=Math.max(inner,outer);
    pier(W,inner,z,lift);pier(W,outer,z,lift);
    wicket(W,x+.33,X-.33,z,lift);
    const y=Math.max(ground(x,z),ground(X,z))+lift+2.87,wood='#a77f6c',pale='#cbb9a2';
    for(const v of [-.2,.2])box('plain',(x+X)/2,y,z+v,X-x+1.16,.2,.13,wood);
    for(let i=0;i<10;i++){
      const u=x-.5+(X-x+1)*i/9;
      box('plain',u,y+.2+.01*Math.sin(i*4),z,.095,.17,1.52+.06*Math.sin(i*2.7),i%3?pale:'#bda98f',.02*Math.sin(i*5));
    }
    // The drive leaf stands open along the kerb, high at the hinge.
    const a=V(inner,0,z+.34),b=V(inner,0,z+2.5),Y=ground(inner,z+1.4)+lift;
    for(const p of [a,b])box('metal',p.x,Y+.06,p.z,.055,p===a?2.05:1.62,.055,iron);
    for(const h of [.1,.95])box('metal',inner,Y+h,z+1.42,.04,.045,2.16,iron);
    let p=V(inner,Y+2.08,z+.34);
    for(let i=1;i<=6;i++){const q=V(inner,Y+2.08-.42*Math.sin(i/6*Math.PI/2),z+.34+2.16*i/6);beam('metal',p,q,.045,.045,iron);p=q}
    for(let i=1;i<12;i++){
      const t=i/12;box('metal',inner,Y+.1,z+.34+2.16*t,.017,1.98-.42*Math.sin(t*Math.PI/2),.017,iron);
    }
    walls.push([inner,z+.3,inner,z+2.5]);
  }
  // Mirror and turn left disc for cars leaving the drive.
  cquSheet(W,W.compact);
  const mx=549.3,mz=294.05,my=ground(mx,mz);
  driveMirror(W,mx,mz,.04,1);
  W.cyl('metal',mx-.007,my+2.4,mz-.178,.033,1.25,'#39806a',8);
  disc(W,mx-.007,my+3.2,mz-.13,0,1,.3,'up',false,-Math.PI/2);
  walls.push([mx-.06,mz,mx+.06,mz]);
  // Railings run west to the last wing and east to the trees, with a
  // knee-high strip of leaves on the street side.
  if(!W.compact)gardenIron(W);
  fence(W,mid-5.66,mid-10.9,z,lift);
  fence(W,mid+5.66,mid+13.5,z,lift);
  for(const [a,b] of [[mid-10.9,mid-5.9],[mid+5.9,mid+13.5]])
    clippedHedge(W,()=>z-.62,a,b,.72,.42,[.66,.98,.62],-.14,true);
  // A white and red banded post carries the second mirror on 福荫路.
  const px=411.25,pz=292.5,py=ground(px,pz);
  driveMirror(W,px,pz,.94,.34,'#dfe0da');
  for(let i=0;i<4;i++)box('metal',px-.94*.178,py+.16+i*.46,pz-.34*.178,.092,.2,.092,'#b93329');
  walls.push([px-.2,pz,px-.05,pz]);
  // Old fig at the corner with its roots over the kerb bed.
  const tx=422.1,tz=307.6,ty=ground(tx,tz);
  for(let i=0;i<11;i++){
    const a=i*.571+.2*Math.sin(i*4),l=.85+.55*Math.abs(Math.sin(i*2.3));
    const at=(d,t,h)=>V(tx+d*Math.cos(a+t),ground(tx+d*Math.cos(a+t),tz+d*Math.sin(a+t))+h+.13,tz+d*Math.sin(a+t));
    let p=at(.1,0,.62);
    for(const [d,t,h,w] of [[.3,.02,.2,.15],[.62*l,.1,.06,.11],[l,.1+.22*Math.sin(i*3),.01,.07]]){
      const q=at(d,t,h);beam('plain',p,q,w,w*.8,i%3?'#7b6c58':'#8a7a64');p=q;
    }
  }
  return [{x:tx,z:tz,k:0,s:1.25,crown:1,azimuth:2.1,c:[.62,.78,.5]}];
}
// Seeded planting that stood in the eastern gate.
export const gateBlocked=t=>t.k<3&&t.x>551.6&&t.x<556&&t.z>303.9&&t.z<309.5;
