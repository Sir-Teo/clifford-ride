// Exit under the gardens between 7座 and 8座. Positive u is towards
// 7座. Positive d goes under the garden from the top of the slope.
import {kerbFrame} from './kerb-frame.js';
import {vergePoint} from './horizon-pergola-plan.js';
const axis=[[1379.4,448.2],[1384.9,450.1],[1390.6,450.5],[1396.3,449.5],
  [1401.6,447.1],[1406,443.5],[1474.7,368.7],[1480.6,359.9]];
const frame=kerbFrame(axis,-360.1981301190487);
export const exitFit=a=>a.slice(44,60).join()===axis.flat().map(v=>Math.round(v*10)).join();
const [X,Z]=frame.point(377.9,7.47),yaw=Math.PI*156/180,C=Math.cos(yaw),S=Math.sin(yaw);
const p=(u,d)=>[X+C*u+S*d,Z-S*u+C*d];
const local=(x,z)=>[C*(x-X)-S*(z-Z),S*(x-X)+C*(z-Z)];
const L=21.6,w=3.303,rail=w+.149,b=w+.14;
export const southCut=[p(-b,0),p(b,0),p(b,L+.161),p(-b,L+.161)];

// Meet the exact inner road edge on the three short segments of the
// bend. The eastern kerb curls round into the brick walk to 8座.
const edge=2.256;
const lip=s=>local(...frame.point(s,edge));
const [[u0,d0],[u1,d1],[u2,d2],[u3,d3]]=frame.spans.slice(1,5).map(i=>lip(i.s));
const interp=(a,b,c,d,x)=>b+(d-b)*(x-a)/(c-a);
export const mouth=u=>u>u1?interp(u0,d0,u1,d1,u):
  u>u2?interp(u1,d1,u2,d2,u):interp(u2,d2,u3,d3,u);
const Q=mouth(-w),a=Math.atan2(u2-u3,d2-d3),radius=1.16;
const head=Q+radius*Math.tan(a*.5);
const R=frame.station(...p(-w-radius+radius*Math.cos(a),head-radius*Math.sin(a)),2.24,2.27)[0];
const s0=frame.station(...p(w,mouth(w)),2.24,2.27)[0];
export const lipBreaks=[-w,u2,u1,w];
export const turn=[p(-w,Q),p(-w,head),frame.point(R,edge)];
// Stop the raised west return 52 cm short of the 242 lane.
export const walk=[],kerb=.17,leftEnd=-7.17;
function cross(center,unit,width){
  const at=t=>[center[0]+unit[0]*t,center[1]+unit[1]*t];
  walk.push([center,at(kerb),at(width)]);
}
for(const d of [0,head/2])cross(p(-w,d),[-C,S],radius-.022);
for(let i=0;i<=15;i++){
  const t=a*i/15,c=Math.cos(t),s=Math.sin(t);
  cross(p(-w-radius+radius*c,head-radius*s),[S*s-C*c,C*s+S*c],radius-.022);
}
for(const [i,j] of [[R,frame.spans[4].s],[frame.spans[4].s,frame.spans[5].s],[frame.spans[5].s,397.11]]){
  const n=Math.ceil((j-i)/.68);
  for(let k=1;k<=n;k++){
    if(i===frame.spans[5].s&&k===n)break;
    const s=i+(j-i)*k/n,full=Math.min(1,(s-R)/2.46);
    walk.push([edge,edge+kerb,edge+radius-.022+.172*full].map(d=>frame.point(s,d)));
  }
}
walk.push([edge,edge+kerb,edge+1.31].map(d=>vergePoint(397.25,d)));
function ribbon(i,j){return [...walk.map(v=>v[i]),...walk.map(v=>v[j]).reverse()]}
const brick=ribbon(1,2),rim=ribbon(0,1);
function contains(poly,x,z){
  let yes=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [u,v]=poly[i],[U,V]=poly[j];
    if((v>z)!==(V>z)&&x<(U-u)*(z-v)/(V-v)+u)yes=!yes;
  }
  return yes;
}
const near=(x,z)=>x>1384&&x<1413&&z>418&&z<450;
export function exitLift(x,z){
  if(!near(x,z))return 0;
  if(contains(brick,x,z))return .191;
  if(contains(rim,x,z))return .211;
  if(contains(turn,x,z))return .133;
  const [u,d]=local(x,z);
  return u>=w&&u<=w+kerb&&d<0&&d>leftEnd?.211:0;
}
export function exitCut(x,z){
  if(!near(x,z))return false;
  const q=frame.station(x,z,1.62,2.78);
  return !!q&&q[0]>s0-.43&&q[0]<397.34;
}
export function exitClear(x,z){
  if(!near(x,z))return false;
  const [u,d]=local(x,z);
  if(Math.abs(u)<w+1.31&&d>mouth(u)-.35&&d<L+.65)return true;
  const q=frame.station(x,z,1.8,4.127);
  return !!q&&q[0]>s0-.44&&q[0]<397.66;
}
export function exitTree(x,z){
  if(x===13940&&z===4465)return [14014,4410,0,97];
  if(x===13959&&z===4358)return [13892,4406,0,107];
}
export function onExit(x,z,m=0){
  if(!near(x,z))return false;
  const [u,d]=local(x,z);
  return d<=L+m&&Math.abs(u)<=(d<0?w:rail)+m&&d>=mouth(u)-m;
}

// The narrow rubber threshold is on the garage apron only. The
// centreline of 241 keeps the survey terrain and the original kerb.
export const strip=[-1.589,-1.495,-1.311,-1.217],width=2.99;
function height(u,d,ground){
  if(d<=-1.009){
    const [a,b,c,e]=strip;
    const k=Math.max(0,Math.min(1,(d-a)/(b-a),(e-d)/(e-c)));
    return ground(...p(u,d))+.133+(Math.abs(u)<=width?.031*k:0);
  }
  // A flat grate bridges the small kink in the terrain. The grade
  // across the drain eases out on the way down to the portal.
  const j=Math.min(0,d);
  const h=interp(-w,ground(...p(-w,j)),w,ground(...p(w,j)),u);
  if(d<=0){
    const t=Math.min(1,(d+1.009)/.506);
    return ground(...p(u,d))*(1-t)+h*t+.133;
  }
  const base=ground(X,Z),q=d<=2?d*d*.25:d<L-2?d-1:L-2-(L-d)**2*.25;
  return base+.133+(h-base)*Math.max(0,1-d/15)-.119*d-.065*q;
}
export const exitPlan={C,S,yaw,p,w,L,rail,height};
export function exitFloor(x,z,ground){
  if(onExit(x,z))return height(...local(x,z),ground);
}
