// The diagonal paving between the turn and the west arcade at 5座.
// Use a fixed tangent on 241 so the distant path keeps its width.
import {frame} from './horizon-shoulder.js';
import {brickPoint} from './horizon-brick.js';
import {fiveCenter,fiveHalf} from './horizon-five-plan.js';
const s=230.73,{u,v}=frame.span(s),[x,z]=frame.point(s,0);
export const half=3.434,depth=32.825,separation=1.417,postsAt=4.411;
export const point=(a,d)=>[x+u*a+v*d,z+v*a-u*d];
export const local=(a,b)=>[(a-x)*u+(b-z)*v,(a-x)*v-(b-z)*u];
const ramp=t=>Math.max(0,Math.min(t,1));
// Preserve the street edge at the five posts. Ease the crossfall on
// the long court, then blend the paving back into the original lawn.
export const rise=(a,d)=>.142+.015*(a+half)*ramp((d-4.5)/5)*ramp((depth-d)/7)
  -.085*ramp((d-depth+1.6)/1.6);
export function limeCut(X,Z){
  if(X<1264||X>1271||Z<384||Z>392)return false;
  const [a,d]=local(X,Z);
  return d>1.82&&d<2.788&&Math.abs(a)<half+.194;
}

// The far end of the narrower garden path meets the planted side
// of the 5座 access at a right angle, before its low white walls.
export const join=16.489,span=.789,entrance=.354,steps=36;
const a=point(half,join),c=point(half+4.237,join);
const e=brickPoint(fiveCenter-fiveHalf,entrance);
const d=brickPoint(fiveCenter-fiveHalf-4.048,entrance);
// Offset along the true normal so the branch stays wide enough
// in both bends. At each end the normal follows the joining path.
export function branch(t,b=0){
  const r=1-t;
  const [X,Z]=a.map((q,i)=>q*r**3+3*c[i]*r*r*t+3*d[i]*r*t*t+e[i]*t**3);
  const [dx,dz]=a.map((q,i)=>(c[i]-q)*r*r+2*(d[i]-c[i])*r*t+(e[i]-d[i])*t*t);
  const f=b/Math.hypot(dx,dz);
  return [X+f*dz,Z-f*dx];
}
const hi=rise(half,join);
export const sideRise=t=>hi+(.067-hi)*t;
const links=Array.from({length:steps+1},(_,i)=>[branch(i/steps,-span),branch(i/steps,span)]);
function fraction(a,b,c,X,Z){
  const x=b[0]-a[0],z=b[1]-a[1],u=c[0]-a[0],v=c[1]-a[1],s=X-a[0],t=Z-a[1];
  const k=x*v-z*u,l=(s*v-t*u)/k,r=(t*x-s*z)/k;
  if(l>=-1e-8&&r>=-1e-8&&l+r<=1.00000001)return r;
}
function atLink(X,Z){
  if(X<1279||X>1286||Z<381||Z>400)return;
  for(let i=0;i<steps;i++){
    const [a,b]=links[i],[c,d]=links[i+1];
    const r=fraction(a,b,d,X,Z);
    if(r!=null)return (i+r)/steps;
    const k=fraction(c,d,a,X,Z);
    if(k!=null)return (i+1-k)/steps;
  }
}
export function limeLift(X,Z){
  if(X<1264||X>1296||Z<366||Z>401)return 0;
  const [a,d]=local(X,Z);
  if(Math.abs(a)<=half+1e-7&&d>=2.256&&d<=depth)return rise(a,d);
  const t=atLink(X,Z);
  return t==null?0:sideRise(t);
}
export function limeClear(X,Z){
  if(X<1263||X>1297||Z<366||Z>402)return false;
  const [a,d]=local(X,Z);
  if(Math.abs(a)<half+.623&&d>2.17&&d<depth+.71)return true;
  return atLink(X,Z)!=null;
}

// Keep the survey slots and the parked fleet's seeded colours.
// Retain the trees in the beds beside the walk and off the branch.
const moves=[
  [12663,3846,-5.45,6.257,1,58],[12706,3906,5.74,7.373,0,101],
  [12742,3940,9.327,5.52,0,117],[12823,3969,14.78,8.204,0,102],[12848,3755,-4.683,23.325,0,102],
  [12666,3842,-4.733,6.756,2,73],[12680,3860,-4.577,7.67,2,91],
  [12691,3876,-4.528,8.674,2,72],[12702,3891,-4.425,9.367,2,82],
  [12712,3905,4.721,8.862,2,74]
];
export function limeTree(x,z){
  if(x<12660||x>12850||z<3750||z>3970)return;
  for(const [a,b,t,d,k,h]of moves)if(x===a&&z===b){
    const [X,Z]=point(t,d);
    return [Math.round(X*10),Math.round(Z*10),k,h];
  }
}
