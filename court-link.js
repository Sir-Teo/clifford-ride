import {kerbShift} from './funing-walk.js';

// On the narrow D区 streets the parked row leaves room for two
// parallel walking lines on the other half of the shared carriageway.
const lane=offset=>({offset,mix:1,turn:.04});
const near=lane(-1.04),far=lane(2.38),bend=lane(1.7),link=lane(5);
export function courtLink(i,d,side){
  if(i===707)return side<0?far:near;
  if(i===708)return side>0?far:near;
  if(i===706)return side<0?bend:near;
  if(i===688)return link;
  if(i===10){
    // Leave space for the parallel car just above the southern gate.
    const gap=Math.max(17-d,d-24);
    return side>0||gap>=8?far:gap<=0?near:lane(-1.04+gap*3.42/8);
  }
}

// The curved road joins the start of each avenue. Blend the last
// few metres into its actual pavement normal, reversing at 福临路.
export function linkPoint(r,d,side,a,line,roads){
  const [x,z,u,v]=a,w=line.offset*side;
  const t=kerbShift(r,d,w);
  let X=x-v*w+u*t,Z=z+u*w+v*t;
  if(r.i===688){
    const start=d<6,gap=start?d:r.len-d;
    if(gap<6){
      const q=roads[start?698:230],length=q.L[1],s=side*(start?-5.4:5.7)/length;
      X+=(v*w-(q.p[1][1]-q.p[0][1])*s)*(1-gap/6);
      Z+=((q.p[1][0]-q.p[0][0])*s-u*w)*(1-gap/6);
    }
  }
  return [X,Z];
}
