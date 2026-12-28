// The red brick walk between the apron of 3座 and the west wing of 5座.
// Positive d points towards the flats. The two existing mouths cross
// the walk at different angles and with different lip heights.
import {kerbFrame} from './kerb-frame.js';
import {axis} from './horizon-shoulder.js';
import {point as garden,local,half} from './horizon-lime-plan.js';
import {brickPoint} from './horizon-brick.js';
import {fiveCenter,fiveHalf,toe} from './horizon-five-plan.js';

export const bend=kerbFrame([[1254.2,350],[1254.3,361.6],[1256.8,372.9],...axis.slice(0,5)],-188.68752005666954);
export const start=207.21,end=259.36,near=2.256,far=3.586;
const line=(s,A,B)=>{
  const r=bend.span(s);
  const [,a]=bend.station(...A,0,6),[,b]=bend.station(...B,0,6);
  const from=(A[0]-r.x)*r.u+(A[1]-r.z)*r.v;
  const skew=((B[0]-A[0])*r.u+(B[1]-A[1])*r.v)/(b-a);
  return d=>r.s+(from+skew*(d-a)-d*r.a)/(1+d*(r.b-r.a)/r.l);
};
const edge=k=>line(230,garden(k*half,near),garden(k*half,far));
const gate=k=>{
  const u=fiveCenter+k*fiveHalf,base=toe(u);
  return line(253,brickPoint(u,base),brickPoint(u,base+1.44));
};
export const cuts=[edge(-1),edge(1),gate(-1),gate(1)];
const ramp=t=>Math.max(0,Math.min(1,t));
export function step(s,d){
  const h=d<=2.474?.211:.191;
  if(s<237){
    const delta=Math.max(cuts[0](d)-s,s-cuts[1](d));
    return .142+(h-.142)*ramp(delta/1.326);
  }
  const delta=Math.max(cuts[2](d)-s,s-cuts[3](d));
  const y=.067+.071*ramp((2.563-d)/.307);
  return y+(h-y)*ramp(delta/2.18);
}
function station(x,z){
  if(x<1257||x>1291||z<366||z>407)return;
  const q=bend.station(x,z,1.73,3.998);
  if(q&&q[0]>=start-1e-7&&q[0]<=end+1e-7)return q;
}
export function shadeCut(x,z){
  const q=station(x,z);
  return q&&q[1]<2.78;
}
export function shadeClear(x,z){
  return !!station(x,z);
}

// The small court is separated from the broad walk by a strip of grass.
// Its projecting T-shaped stone plinth stays above the surrounding paving.
export const stones=[[216.323,3.899],[216.986,3.884],[216.688,4.397]].map(q=>bend.point(...q));
export const dais=[[-16.84,-10.564,8.452,11.953],[-14.184,-11.938,7.486,8.452]];
export const terrace=u=>20.375-.055*(u+13.061),bed=.138;
export const court=(u,v)=>u>=-16.986&&u<=-6.23&&v>=(u< -14.8?6.746:5.926)&&v<=12.083;
export function shadeLift(x,z,ground){
  if(x<1257||x>1291||z<361||z>407)return 0;
  const q=station(x,z);
  if(q&&q[1]>=near-1e-7&&q[1]<=far+1e-7)return step(...q);
  if(x<1260||x>1275||z>385)return 0;
  if(ground&&x<1265&&z>373&&z<379)for(const [a,b]of stones){
    const d=Math.hypot(a-x,b-z);
    if(d<.277)return ground(a,b)-ground(x,z)+(d<.219?.112:.105);
  }
  const [u,v]=local(x,z);
  if(!court(u,v))return 0;
  if(ground&&dais.some(([a,b,c,d])=>u>=a&&u<=b&&v>=c&&v<=d))return terrace(u)-ground(x,z);
  return bed;
}

// Preserve row order for vehicle colour selection. Move the three palms
// off the paving and the low shrubs back into the planted margin.
export function shadeTree([x,z,k,h]){
  if(x<12570||x>12910||z<3660||z>4070)return;
  const q=station(x/10,z/10);
  if(!q)return;
  let s=q[0],d=4.367;
  if(k<2){
    if(x===12602)return [12607,3713,1,43];
    if(x===12826){s=249.44;d=5.187}
    if(x===12872){s=258.33;d=5.925}
  }else if(s<226){
    if(s>218&&s<220)s=219.36;
    if(s>222)s-=1.124;
    d=4.518;h=47;
  }else if(s>251&&s<255)s+=s>253?1.3:-1.644;
  const [X,Z]=bend.point(s,d);
  return [Math.round(X*10),Math.round(Z*10),k,h];
}
