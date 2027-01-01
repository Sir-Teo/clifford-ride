import {canReverse} from './road-direction.js';
// Coordinates are metres east and south of the same origin as the ride.
// Never feed untrusted URL numbers directly to the road index or renderer.
import {clamp,at} from './road-surface.js';
import {seg,rideable} from './navigation.js';

export function parsePosition(hash,box){
  const [tag,...args]=hash.split('/');
  if(!['#explore','#bike','#air','#drive'].includes(tag)||args.length!==3||
    args.some(v=>!v.trim()||!Number.isFinite(Number(v))))return null;
  const [x,z,n]=args.map(Number);
  if(x<box[0]||x>box[1]||z<box[2]||z>box[3])return null;
  if(tag==='#drive')return {x,z,h:n%(Math.PI*2),drive:true};
  if(tag==='#bike')return {x,z,h:n%(Math.PI*2)};
  if(tag==='#air')return {x,z,d:clamp(n,60,2600),yaw:0,p:1.03,minD:32};
  return {x,z,s:clamp(n,.05,14)};
}
export function viewHash(type,x,z,v){
  return '#'+type+'/'+x.toFixed(3)+'/'+z.toFixed(3)+'/'+v.toFixed(5);
}
// On an explicit selection check every eligible segment, including more
// distant lanes across a park or lake. Only invoked after a gesture ends.
export function ridePoint(roads,x,z,selected,turnAround=false){
  let best=Infinity,chosen;
  for(const r of selected?[selected]:roads){
    if(!rideable(r)||r.spur||r.len<=15&&!(r.foot&&r.inset*2<r.len))continue;
    for(let i=1;i<r.p.length;i++){
      const a=r.p[i-1],b=r.p[i];
      if(x<Math.min(a[0],b[0])-best||x>Math.max(a[0],b[0])+best||
         z<Math.min(a[1],b[1])-best||z>Math.max(a[1],b[1])+best)continue;
      const [distance,,,t]=seg(x,z,a,b);
      if(distance>=best)continue;
      best=distance;
      chosen={r,d:r.L[i-1]+t*(r.L[i]-r.L[i-1])};
    }
  }
  if(!chosen)return selected?ridePoint(roads,x,z):null;
  const {r,d}=chosen;
  const inset=r.inset??4;
  const [X,Z,tx,tz]=at(r,clamp(d,inset,r.len-inset));
  const dir=canReverse(r,d)&&(d>r.len/2)!==turnAround?-1:1, offset=r.foot?0:r.w*.2*dir;
  return {x:X-tz*offset,z:Z+tx*offset,h:Math.atan2(tx*dir,-tz*dir),r};
}
