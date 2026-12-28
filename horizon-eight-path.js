// 祈福天湖一街 beside 8座. Five posts close a broad garden walk
// to cars. The camera sees the first bend, but not its destination.
// Positive d goes into the garden, increasing s goes towards 8座.
import {verge,vergePoint as point} from './horizon-pergola-plan.js';

export const left=408.1,right=415.02,depth=41.8;
export const mid=(left+right)*.5,half=(right-left)*.5;
const start=397.25,finish=416.006,outer=2.256;
const frame=verge.frame;
const bend=d=>.027*Math.max(0,d-27)**2;
export const trail=(u,d)=>point(mid+u+bend(d),d);
function locate(x,z){
  if(x<1380||x>1424||z<387||z>438)return;
  return frame.station(x,z,1.8,depth+1.06);
}
export function eightCut(x,z){
  const q=locate(x,z);
  return !!q&&q[1]<2.712&&q[0]>=start-.15&&q[0]<=finish+.07;
}

// The road descends towards 8座. Keep its crossfall at the turnout,
// ease the crown on the long garden section, then return to the soil.
export function rise(u,d){
  const ease=Math.min(1,Math.max(0,(d-4.5)/7.8),Math.max(0,(depth-d)/22));
  return .142+ease*(u+half)*.036;
}
export const west=[start,399.08,401.52,left];
const edges=[2.256,2.256,5.168,5.168];
export function vergeEdge(s){
  if(s<west[1])return edges[0];
  if(s>=west[2])return edges[2];
  return edges[1]+(edges[2]-edges[1])*(s-west[1])/(west[2]-west[1]);
}
export function eightLift(x,z){
  const p=locate(x,z);
  if(!p)return 0;
  const [s,d]=p,u=s-bend(d)-mid;
  if(d<outer)return 0;
  if(d<=depth&&Math.abs(u)<=half+1e-7)return rise(u,d);
  if(s>=start&&s<left){
    const k=d-vergeEdge(s);
    if(k<0)return .139;
    if(k<1.31)return k<.17?.211:.191;
  }
  if(s>right&&s<finish&&d<3.586){
    const r=Math.hypot(Math.max(0,right+.607-s),Math.max(0,outer+.607-d));
    return r>.607?.14:r>=.437?.211:.191;
  }
  return 0;
}
export function eightClear(x,z){
  const p=locate(x,z);
  if(!p)return false;
  const [s,d]=p;
  if(s>=start-.13&&s<left&&d<vergeEdge(s)+1.56)return true;
  return d<depth+.62&&Math.abs(s-mid-bend(d))<half+.413;
}

// Rotate existing trees back onto the garden strip so indices and
// the rest of the parked fleet retain their original random seeds.
const moves=[
  [14178,4257,right+1.51,4.42],
  [14021,4139,left-1.106,22.543],
  [13926,3967,411.77,40.17],
  [13989,4052,417.749,31.314],
  [13970,3968,420.373,38.173]
];
export function eightTree(x,z){
  for(const [a,b,s,d] of moves)if(a===x&&b===z){
    const [X,Z]=point(s,d);
    return [Math.round(X*10),Math.round(Z*10),0,94];
  }
}

// Concrete under the single silver car. This part goes into the road
// batch so the tyre solver sees the shoulder, including the little taper.
export function eightBay({buf,ground}){
  const lane=buf('lane',...point(404,3.7));
  const v=(s,t)=>{
    const [x,z]=point(s,outer+(vergeEdge(s)-outer)*t);
    return [x,ground(x,z)+.139,z];
  };
  for(let k=2;k<west.length;k++){
    const a=west[k-1],b=west[k],n=Math.ceil((b-a)/.59);
    for(let j=0;j<n;j++)for(let i=0;i<4;i++){
      const s=a+(b-a)*j/n,S=a+(b-a)*(j+1)/n,t=i*.25;
      const q=[v(s,t),v(S,t),v(S,t+.25),v(s,t+.25)];
      lane.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.4,z*.4]),[.414,.417,.423]);
    }
  }
}
