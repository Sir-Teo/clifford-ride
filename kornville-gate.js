// Closed garden entrance on the C/D lane at 康怡雅园. The pavement
// on the boulevard is separated from the inside drive by grass and
// nine individual stones. See docs/kornville-gate.md.
import {kornvillePanel,kornvillePier} from './kangyi-stone.js';
import {northEnd,broadLeaves} from './kornville-north.js';
import {terraceLift} from './kornville-terrace.js';
import {border} from './huoli-greens.js';

const X=-504.32,Z=425.1,gate=2.52,first=-514.19,last=-501.11;
const slot=(last-X)/9,slabWidth=.31,coverX=-501.56;
const apron=x=>.144-Math.max(0,x+512)*.0134;
// Grass meets the back of the raised pavement on 649. Leave both the
// traffic kerb and the shoulder alone. Fold the ends back to terrain.
const lip=-500.42,north=423,south=426.7;
const bank=(x,z)=>.26*Math.max(0,Math.min((x-last)/(lip-last),z-north+1,south+1-z));
export function sideGateLift(x,z){
  if(z<=393.3)return terraceLift(x,z);
  if(x<first||x>lip)return 0;
  if(x>=last)return bank(x,z);
  if(Math.abs(z-Z)>1.91)return 0;
  if(x<=X)return apron(x);
  if(Math.abs((x-X)%slot-slot/2)<slabWidth/2&&Math.abs(z-Z+.713)<.311)return .036;
  const r=Math.hypot(x-coverX,z-Z-.173);
  if(r<.352)return r<.311?.04:.034;
  return 0;
}

function drive({buf,lin,ground,box,cyl,D}){
  const b=buf('pave',X,Z),stone=lin('#afa79b'),edge=lin('#c3beac');
  const slab=(x,v,h=0)=>[x,ground(x,Z+v)+apron(x)-h,Z+v];
  const panel=(q,n,c)=>b.quad(...q,n,q.map(([u,,v])=>[u*.38,v*.38]),c);
  for(const [a,r] of [[first,-512],[-512,-509.45],[-509.45,-506.88],[-506.88,X]]){
    for(const s of [-1,1]){
      const v=1.91*s;
      panel([slab(a,0),slab(r,0),slab(r,v),slab(a,v)],[0,1,0],stone);
      panel([slab(a,v),slab(r,v),slab(r,v,.242),slab(a,v,.242)],[0,0,s],edge);
    }
  }
  for(let i=0;i<9;i++){
    const x=X+(i+.5)*slot,z=Z-.713;
    box('plain',x,ground(x,z)-.064,z,slabWidth,.1,.622,i%3?'#aea697':'#b7b09d');
  }
  const x=coverX,z=Z+.173,y=ground(x,z);
  cyl('metal',x,y-.061,z,.352,.095,'#71685b',20);
  cyl('metal',x,y+.034,z,.311,.006,'#524c45',20);
  for(const s of [-1,1])box('metal',x,y+.04,z+s*.207,.103,.009,.033,'#312e28');
  // Sample the same grass and canopy shadows as the adjoining terrain.
  const grass=buf('terrain',last,Z),[x0,x1,z0,z1]=D.box;
  const pt=(u,v)=>[u,ground(u,v)+bank(u,v),v];
  // The first-to-third diagonal is the crease on each tapered end.
  for(const [a,r] of [[north-1,north],[north,424],[424,426],[426,south],[south,south+1]]){
    const p=[pt(last,a),pt(last,r),pt(lip,r),pt(lip,a)];
    if(a===south)p.push(p.shift());
    grass.quad(...p,[-.35,.936,0],p.map(([u,,v])=>[(u-x0)/(x1-x0),1-(v-z0)/(z1-z0)]),[1,1,1]);
  }
}

export function gardenGate({box,solid,ground,buf,lin},X,Z,gate,lift,plain=false){
  const base=ground(X,Z)+lift+.035,rail='#2d2c30',brass='#a99066',width=gate-.23;
  const part=(z,y,w,h,x=0,d=.057,c=rail,tilt=0)=>box('metal',X+x,base+y,Z+z,d,h,w,c,0,tilt);
  const stroke=(z,y,v,h,r,x=0,c=rail)=>part((z+v)/2,(y+h)/2,Math.hypot(v-z,h-y),r,x,.041,c,Math.atan2(y-h,v-z));
  // The top rises to the centre seam. Keep the black middle
  // plates and short inset frame on the northern half.
  const arch=z=>1.892+.225*Math.cos(z*Math.PI/(width*2));
  // Thin punched ironwork is visible from both the lane and 福怡路.
  // Use two faces per strip. The full-depth rails still carry the leaves.
  const iron=buf('metal',X,Z),ink=lin(rail),uv=[[0,0],[1,0],[1,1],[0,1]];
  function diamond(z,y,w,h,r,x){
    for(const s of [-1,1]){
      const p=(i,k)=>[X+x+s*.007,base+y+k,Z+z+i];
      for(const a of [-1,1])for(const b of [-1,1]){
        const q=[p(a*w,0),p(0,b*h),p(0,b*(h-r)),p(a*(w-r),0)];
        if(a*b===s)q.reverse();
        iron.quad(...q,[s,0,0],uv,ink);
      }
    }
  }
  for(const s of [-1,1]){
    for(const z of [.048,width-.061])part(s*z,.047,.077,arch(z)-.016,.002,.084);
    for(const y of [.034,.218,1.589,1.738])part(s*width/2,y,width-.073,.042);
    part(s*.313,.888,.604,plain?.601:.507,.044,.045);
    if(!plain){
      part(s*.313,1.468,.604,.021,.044,.045);
      for(let i=0;i<6;i++)diamond(s*(.061+i*.1),1.427,.051,.047,.018,.047);
    }
    for(let i=0;i<16;i++){
      const b=s*width*(i+1)/16,z=s*width*(i+.5)/16;
      part(z,.073,.023,arch(z)-.072);
      if(i%2===0){
        const a=s*width*i/16,c=s*width*(i+2)/16;
        stroke(a,arch(a),c,arch(c),.052);
        diamond(b,1.678,.098,.108,.03,.027);
      }
    }
    if(!plain)for(const side of [-1,1])for(let i=0;i<8;i++){
      const tip=t=>[s*1.561+side*(.066+.081*Math.sin(t*.72)),1.138-.116*Math.cos(t*.72)];
      stroke(...tip(i),...tip(i+1),.023,.039,brass);
    }
  }
  if(!plain){
    part(-1.141,.121,.065,1.764,.046,.049);
    part(-1.679,1.337,1.069,.359,.046,.044);
    part(-1.243,1.031,.192,.03,.088,.051,brass);
  }
  solid(X,Z,.168,2*gate);
}

export function sideGate(W){
  const [x,z]=northEnd,dx=(X-x)/2,dz=(Z+gate-z)/2;
  for(let i=1;i<=2;i++)kornvillePanel(W,x+dx*i,z+dz*i,dx,dz);
  for(let j=0;j<5;j++)kornvillePanel(W,X,Z-gate-4.103*j,0,4.103);
  kornvillePier(W,X,Z-gate-5*4.103);
  drive(W);
  gardenGate(W,X,Z,gate,apron(X));
  border(W,[[-502.64,435.81],[-503.31,428.09]],.826,.43);
  border(W,[[-503.53,422.07],[-503.49,402.36]],.952,.448);
  border(W,[[-502.87,407.04],[-502.87,402.71]],.845,.547,[1.18,.286,.424]);
  for(let i=0;i<4;i++)broadLeaves(W,-503.4+i*.174,428.91+i*1.914,i);
  for(let i=0;i<9;i++)broadLeaves(W,-503.637,421.822-i*2.314,i+4);
}
