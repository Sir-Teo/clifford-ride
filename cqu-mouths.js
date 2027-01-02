// Rounded corners where the C区 streets meet 福华路, 一街 to 十街. On 2 May
// 2017 the kerb turns into each street on a radius of about a metre and a
// half, then drops back to the verge behind the corner tree. North of 七街
// the cement footway turns with it. South of there the clipped hedge does.
// See docs/fuhua-courts.md.
import {cquPoint,cquRoads,streetCentre,vergeKerb} from './cqu-site.js';

// Street centre on the avenue, and how far the straight kerb is cut back to
// the north and south. The gate side of 一街 and the booth on 七街 keep the
// plain end.
const mouths=[];
for(const i of cquRoads.keys()){
  const c=streetCentre(i,598);
  if(c<-240)mouths.push([c,i?4.5:2.9,i===5?2.9:4.5,i]);
}
const axis=z=>600.7+(z+575.4)*.00395;
const edge=4.49,radius=1.5,back=6.6,line=5.06;
// The yard south of the restaurant lies level with the east lane edge.
// A planted strip with lattice boxes divides it from the restaurant terrace.
// Stop 09004800121705021623462209B.
const yard=[605.95,626.8,-379.7,-374.7],lip=[605.95,611.4,-384.3,-379.7];
export const yardBed=[611.4,626.8,-384.1,-379.9];
const within=(x,z,[a,b,c,d],pad)=>x>a-pad&&x<b+pad&&z>c-pad&&z<d+pad;
export const yardCut=z=>z>lip[2]&&z<yard[3];
export const inFuhuaYard=(x,z,pad=0)=>within(x,z,yard,pad)||within(x,z,lip,pad);
export const atYardBed=(x,z)=>within(x,z,yardBed,.3);
export function makeYard({ground,box,buf,lin}){
  const B=buf('lane',617,-380),c=lin('#a7b4bd'),P=(x,z)=>[x,ground(x,z)+.155,z];
  for(const [l,r,a,b] of [yard,lip]){
    const n=Math.round((r-l)/2),m=Math.round((b-a)/2);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const x=l+(r-l)*i/n,X=l+(r-l)*(i+1)/n,z=a+(b-a)*j/m,Z=a+(b-a)*(j+1)/m,q=[P(x,z),P(x,Z),P(X,Z),P(X,z)];
      B.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.31,z*.31]),c);
    }
  }
  // Low edging stones beside the grass.
  for(let j=0;j<3;j++){
    const r=yard[1],d=(yard[3]-yard[2])/3,z=yard[2]+d*(j+.5);box('kerb',r,ground(r,z)-.1,z,.14,.3,d,'#8d908d');
  }
}
export const mouthCut=z=>mouths.some(([c,n,s])=>z-c>-n&&z-c<s);

// The kerbside hedge from 七街 on follows the same curve at each end.
export function hedgeTurn(a,b){
  const near=z=>mouths.find(([c,n,s])=>z<c?n>4&&c-z<9:s>4&&z-c<9),p=near(a),q=near(b);
  const bend=z=>{
    const c=p&&z<a?p[0]:q&&z>b?q[0]:null,t=c===null?0:4.6-Math.abs(z-c);
    return t>0?5.99-Math.sqrt(.865-t*t)-line:0;
  };
  return {a:p?p[0]+3.85:a,b:q?q[0]-3.85:b,bend};
}

// Filled corners, for the walking height.
export const corners=[];
export function cornerLift(x,z){
  if(inFuhuaYard(x,z))return .155;
  for(const c of corners)if(x>c.x0&&x<c.x1&&z>c.z0&&z<c.z1){
    const t=(x-c.x0)/(c.x1-c.x0),i=c.us.findIndex(u=>u>=t),j=Math.max(1,i);
    const k=c.ks[j-1]+(c.ks[j]-c.ks[j-1])*(t-c.us[j-1])/(c.us[j]-c.us[j-1]);
    return (z-k)*c.sign>0?c.h:0;
  }
  return 0;
}

// The end of the straight footway, on the stations used by the road kerbs.
function footwayEnd(W,c,sign){
  const r=W.roads[230],n=Math.round(r.len/1.5);
  const at=d=>{
    const i=Math.max(1,r.L.findIndex(l=>l>=d)),t=(d-r.L[i-1])/(r.L[i]-r.L[i-1]);
    return r.p[i-1][1]+(r.p[i][1]-r.p[i-1][1])*t;
  };
  let best=null;
  for(let i=0;i<=n;i++){
    const z=at(Math.min(r.L.at(-1),r.len*i/n));
    if((z-c)*sign>0&&!mouthCut(z)&&(best===null||Math.abs(z-c)<Math.abs(best-c)))best=z;
  }
  return best;
}

export function mouthCorner(W,g,limit,laneTop){
  const {s}=g,lawn=s.n===1&&g.end&&g.T===1;
  // By the corner lawn the row stops short, so the turn has its own kerb.
  const a=lawn?594.3-s.x:g.u,b=lawn?596.2-s.x:g.U,end=cquPoint(s,b,limit(s,b)),c=mouths.find(m=>Math.abs(m[0]-end[1])<5),planted=c&&c[3]+(s.side<0?1:0)>5;
  if(!g.end||g.T!==1||!c||end[0]<594||!W.roads)return false;
  const inner=cquPoint(s,b,limit(s,b)-1),sign=Math.sign(inner[1]-end[1]);
  if((sign<0?c[1]:c[2])<4)return false;
  const {ground,buf,lin}=W,x0=axis(c[0]),E=footwayEnd(W,c[0],sign),h=(W.roadY?.(W.roads[230].c)??.15)+.12;
  const u0=x0-back-s.x,us=[0,.3,.6,1].map(t=>a+(x0-edge-radius-s.x-a)*t).filter(u=>Math.abs(u-u0)>.1).concat(u0);
  for(let i=1;i<=6;i++)us.push(x0-edge-radius*(1-Math.sin(i*Math.PI/12))-s.x);
  us.sort((p,q)=>p-q);
  const kerb=u=>{
    const d=x0-s.x-u,l=limit(s,u)-.1,w=edge+radius-d;
    if(w>0)return l-radius*(1-Math.sqrt(Math.max(0,1-(w/radius)**2)));
    const t=Math.min(1,-w/Math.max(.1,-(edge+radius-x0+s.x+a))),m=t*t*(3-2*t);
    return lawn?l:l+(vergeKerb(s)-l)*m;
  };
  const P=(u,v,y)=>{const [x,z]=cquPoint(s,u,v);return [x,ground(x,z)+y,z]};
  // Distance from the houses at which the corner meets the footway's end.
  const rear=u=>{const v=limit(s,u),z=cquPoint(s,u,v)[1];return v-Math.abs(E-z)};
  const quad=(m,p,n,tint,f=.31,shade)=>{
    if(s.side<0&&n[1]>.5){p.reverse();shade?.reverse()}
    buf(m,s.x+b,s.z).quad(...p,n,p.map(([x,,z])=>[x*f,z*f]),lin(tint),undefined,shade);
  };
  const up=[0,1,0];
  for(let i=1;i<us.length;i++){
    const u=us[i-1],U=us[i],k=kerb(u),K=kerb(U),t=Math.hypot(U-u,K-k),n=[(k-K)/t,0,s.side*(U-u)/t];
    const soil=planted;
    quad('lane',[P(u,k-.02,laneTop),P(u,limit(s,u)+.06,laneTop),P(U,limit(s,U)+.06,laneTop),P(U,K-.02,laneTop)],up,'#cbc3ba');
    const e=.17,B=Math.min(rear(u),k-e),C=Math.min(rear(U),K-e);
    // South of 七街 the clipped hedge fills the turn, with paving behind it.
    const d=x0-s.x-(u+U)/2,green=soil&&d<5.75;
    quad('lane',[P(u,B,h-.006),P(u,k-e+.01,h-.006),P(U,K-e+.01,h-.006),P(U,C,h-.006)],up,soil&&d>7.3?'#64584a':'#a9adae');
    if(green){
      const o=e+.12,t=h+.5,f=k-o,F=K-o;
      quad('hedge',[P(u,B,t),P(u,f-.05,t),P(U,F-.05,t),P(U,C,t)],up,'#9db38f',.9);
      buf('hedge',s.x+b,s.z).quad(P(u,f,h),P(U,F,h),P(U,F-.05,t),P(u,f-.05,t),n,[[u,0],[U,0],[U,.5],[u,.5]],lin('#9db38f'),undefined,[.4,.4,.95,.95]);
    }
    quad('kerb',[P(u,k-e,h),P(u,k,h),P(U,K,h),P(U,K-e,h)],up,'#6d7072');
    buf('kerb',s.x+b,s.z).quad(P(u,k,.05),P(U,K,.05),P(U,K,h),P(u,k,h),n,[[u*.5,0],[U*.5,0],[U*.5,.08],[u*.5,.08]],lin('#565a5c'));
  }
  // The short straight piece between the curve and the footway's end.
  const ue=us.at(-1),ke=kerb(ue),re=rear(ue);
  if(ke-re>.05){
    quad('kerb',[P(ue-.17,re,h),P(ue-.17,ke,h),P(ue,ke,h),P(ue,re,h)],up,'#6d7072');
    buf('kerb',s.x+b,s.z).quad(P(ue,re,.05),P(ue,ke,.05),P(ue,ke,h),P(ue,re,h),[1,0,0],[[0,0],[1,0],[1,.08],[0,.08]],lin('#565a5c'));
  }
  const w=us.at(-1)-us[0],ks=us.map(u=>cquPoint(s,u,kerb(u))[1]);
  const zs=[E,...ks];
  corners.push({x0:s.x+us[0],x1:s.x+ue,z0:Math.min(...zs),z1:Math.max(...zs),us:us.map(u=>(u-us[0])/w),ks,sign,h});
  return !lawn;
}
