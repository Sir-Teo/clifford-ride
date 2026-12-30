// Smooth the angle of the lane at survey vertices, then join the lanes on
// opposite sides of a junction by a curve tangent to each carriageway.
import {at} from './road-surface.js';

function lane(r,d,dir,offset,bus){
  const [x,z,u,v]=at(r,d);
  const lo=Math.max(0,d-3.5),hi=Math.min(r.len,d+3.5);
  const a=at(r,lo),b=at(r,hi);
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const tx=dir*(length?(b[0]-a[0])/length:u);
  const tz=dir*(length?(b[1]-a[1])/length:v);
  const usual=r.w*(r.one?.16:.23);
  // Scale the lateral offset by chord / arc length. This is the mean of
  // the normals over the sample, even where an access road doubles back.
  const o=(offset?offset(r,z,usual,x,dir,bus,d):usual)*length/(hi-lo);
  return [x-tz*o,z+tx*o,tx,tz,x,z];
}

function join(p,offset,bus){
  const {r,dir,exit,next:q,before,after}=p;
  const a=lane(r,exit-dir*before,dir,offset,bus);
  const b=lane(q.r,q.d+q.dir*after,q.dir,offset,bus);
  const reverse=r===q.r&&dir!==q.dir;
  const chord=Math.hypot(b[0]-a[0],b[1]-a[1]);
  // At a dead end the two tangents oppose each other. Pull both handles
  // to the road end to turn back across the width of the street.
  const span=before+after;
  const length=reverse?span*.64:Math.min(span/3,chord*.39);
  const u=length*2*before/span,v=length*2*after/span;
  return {a,b,c:[a[0]+u*a[2],a[1]+u*a[3]],d:[b[0]-v*b[2],b[1]-v*b[3]]};
}

export function laneTarget(f,offset){
  const p=f.bend??f.plan;
  const s=f.bend?(f.d-p.next.d)*f.dir:(f.d-p.exit)*f.dir;
  if(!p.next||s<=-p.before||s>=p.after)return lane(f.r,f.d,f.dir,offset,f.bus);
  const {a,b,c,d}=p.curve??=join(p,offset,f.bus);
  const t=(s+p.before)/(p.before+p.after),u=1-t;
  const x=u**3*a[0]+3*u*u*t*c[0]+3*u*t*t*d[0]+t**3*b[0];
  const z=u**3*a[1]+3*u*u*t*c[1]+3*u*t*t*d[1]+t**3*b[1];
  const dx=u*u*(c[0]-a[0])+2*u*t*(d[0]-c[0])+t*t*(b[0]-d[0]);
  const dz=u*u*(c[1]-a[1])+2*u*t*(d[1]-c[1])+t*t*(b[1]-d[1]);
  const length=Math.hypot(dx,dz)||1;
  const [cx,cz]=at(f.r,f.d);
  return [x,z,dx/length,dz/length,cx,cz];
}
