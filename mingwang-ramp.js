// 28 December 2022 east shoulder at the 5 sign. Keep the gate open
// and all equipment off the travel line of 616. See mingwang-ramp.md.
import {at} from './road-surface.js';
const uv=[[0,0],[1,0],[1,1],[0,1]];
// Broken white line on the straight. Keep the terminal point and
// street graph as surveyed, with no inferred tunnel below the podium.
function garagePaint(W){
  const r=W.roads?.[616];
  if(!r)return;
  const paint=W.buf('plain',739,-626);
  const point=(d,u)=>{
    const [x,z,tx,tz]=at(r,d),X=x-u*tz,Z=z+u*tx;
    return [X,W.ground(X,Z)+.152,Z];
  };
  function patch(d,e,l,h,tint){
    paint.quad(point(d,l),point(d,h),point(e,h),point(e,l),[0,1,0],uv,W.lin(tint));
  }
  for(let j=0;j<14;j++)patch(10.4,10.81,(j-7)*.37,(j-6)*.37,j%2?'#292828':'#e9ae38');
  for(let d=28;d<48;d+=4)patch(d,d+2.21,-.073,.073,'#eeede5');
}
export function garageReader(W){
  garagePaint(W);
  const x=733.25,z=-617.74,y=W.ground(x,z)+.155,a=.866;
  const c=Math.cos(a),s=Math.sin(a);
  const P=(u,v,h)=>[x+u*c+v*s,y+h,z-u*s+v*c];
  const part=(u,v,h,w,d,H,col)=>W.box('metal',...P(u,v,h),w,H,d,col,a);
  const iron='#333536',sand='#b48466',alloy='#bab9b1';
  W.solid(x,z,3.92,.78,a);
  part(0,0,-.24,3.92,.78,.316,'#ecae3c');
  const B=W.buf('metal',x,z);
  const stripe=(u,h,slope,v,col)=>B.quad(P(u,v,h),P(u+.193,v,h),
    P(u+.193+slope,v,.071),P(u+slope,v,.071),[s,0,c],uv,W.lin(col));
  for(let i=0;i<10;i++)stripe(-1.946+i*.39,-.18,.045,.396,iron);
  // Dark payment terminal and a separate head on the thin silver mast.
  part(1.33,0,.07,.42,.38,1.19,iron);
  part(1.33,.198,.81,.25,.032,.23,'#5c9ca4');
  part(1.33,.196,.53,.173,.032,.053,alloy);
  part(.6,0,.07,.077,.077,1.42,alloy);
  part(.6,0,1.38,.37,.26,.39,sand);
  part(.6,.139,1.39,.33,.035,.37,iron);
  part(.6,.162,1.502,.18,.029,.117,'#11171f');
  part(-.22,0,.07,.47,.38,.49,'#666660');
  part(-1.39,0,.07,.419,.39,1.26,sand);
  part(-1.39,0,1.33,.446,.414,.063,alloy);
  part(-1.39,-.26,.962,.103,.105,2.99,'#eeeae2');
  for(let j=0;j<4;j++)part(-1.39,-.26,1.46+j*.641,.111,.113,.265,'#b53a32');
}
