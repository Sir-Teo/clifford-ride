// Smooth the angle of the lane at survey vertices, then join the lanes on
// opposite sides of a junction by a curve tangent to each carriageway.
import {at} from './road-surface.js';

const _p0=[0,0,0,0],_p1=[0,0,0,0],_p2=[0,0,0,0];
function lane(r,d,dir,offset,bus){
  const p0=at(r,d,_p0),x=p0[0],z=p0[1],u=p0[2],v=p0[3];
  const delta=r.i===437?Math.abs(d-r.L[5]):r.i===687?Math.abs(d-r.L[4]):Infinity;
  let reach=bus&&r.i===457&&d>170?5:3.5;
  if(delta<6){
    const inside=r.i===437?dir<0:dir>0;
    reach=inside?6:5;
  }
  const lo=Math.max(0,d-reach),hi=Math.min(r.len,d+reach);
  const a=at(r,lo,_p1),b=at(r,hi,_p2);
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const tx=dir*(length?(b[0]-a[0])/length:u);
  const tz=dir*(length?(b[1]-a[1])/length:v);
  const usual=r.w*(r.one?.16:.23);
  // Scale the lateral offset by chord / arc length. This is the mean of
  // the normals over the sample, even where an access road doubles back.
  const o=(offset?offset(r,z,usual,x,dir,bus,d):usual)*length/(hi-lo);
  // The rear of a coach swings across the opposite lane
  // at these two short bends. Blend the centre towards the midpoint
  // of the same chord used for heading. This vanishes on the straights.
  let shiftX=0,shiftZ=0;
  if(bus&&dir<0&&(r.i===458&&d>170&&d<182||r.i===245&&d>363&&d<374)){
    shiftX=(a[0]+b[0]-2*x)*.40;
    shiftZ=(a[1]+b[1]-2*z)*.40;
  }
  // A quadratic arc tangent to both straight segments. The chord
  // above already gives its heading. Round the position with the same
  // reach to avoid dragging the rear wheels over the kerb.
  if(delta<reach){
    const weight=(1-delta/reach)*.25;
    shiftX=(a[0]+b[0]-2*x)*weight;
    shiftZ=(a[1]+b[1]-2*z)*weight;
  }
  return [x-tz*o+shiftX,z+tx*o+shiftZ,tx,tz,x,z];
}

function join(p,offset,bus){
  const {r,dir,exit,next:q,before,after}=p;
  const a=lane(r,exit-dir*before,dir,offset,bus);
  const end=q.d+q.dir*after;
  const b=lane(q.r,p.wrap?end%q.r.len:end,q.dir,offset,bus);
  const reverse=r===q.r&&dir!==q.dir;
  const chord=Math.hypot(b[0]-a[0],b[1]-a[1]);
  // At a dead end the two tangents oppose each other. Pull both handles
  // to the road end to turn back across the width of the street.
  const span=before+after;
  const length=reverse?span*.64:Math.min(span/3,chord*.39);
  const scale=p.fountainExit?.45:p.wrap?.5:2*length/span;
  const u=scale*before,v=scale*after;
  return {a,b,c:[a[0]+u*a[2],a[1]+u*a[3]],d:[b[0]-v*b[2],b[1]-v*b[3]]};
}

export function laneTarget(f,offset){
  const p=f.bend??f.plan;
  const s=f.bend?(f.d-(p.origin??p.next.d))*f.dir:(f.d-p.exit)*f.dir;
  if(!p.next||s<=-p.before||s>=p.after)return lane(f.r,f.d,f.dir,offset,f.bus);
  if(p.fuyiReturn){
    // A single half-circle joins the parallel lanes. Keep the slight
    // difference in endpoint Z so both ends land on their lane.
    const {a,b}=p.curve??=join(p,offset,f.bus);
    const theta=Math.PI*(s+p.before)/(p.before+p.after);
    const sin=Math.sin(theta),cos=Math.cos(theta);
    const t=(1-cos)/2,diameter=b[0]-a[0];
    const x=a[0]+diameter*t,z=a[1]+(b[1]-a[1])*t+diameter*sin/2;
    return [x,z,sin,cos,x,z];
  }
  const {a,b,c,d}=p.curve??=join(p,offset,f.bus);
  const t=(s+p.before)/(p.before+p.after),u=1-t;
  const x=u**3*a[0]+3*u*u*t*c[0]+3*u*t*t*d[0]+t**3*b[0];
  const z=u**3*a[1]+3*u*u*t*c[1]+3*u*t*t*d[1]+t**3*b[1];
  // Look towards the front axle as the coach straightens. The centre
  // stays on the same cubic and the final tangent meets the exit lane.
  const h=p.fountainExit?Math.min(1,t+.2*Math.max(0,Math.min(1,(t-.36)*4))):t,g=1-h;
  const dx=g*g*(c[0]-a[0])+2*g*h*(d[0]-c[0])+h*h*(b[0]-d[0]);
  const dz=g*g*(c[1]-a[1])+2*g*h*(d[1]-c[1])+h*h*(b[1]-d[1]);
  const length=Math.hypot(dx,dz)||1;
  const cp=at(f.r,f.d,_p0);
  return [x,z,dx/length,dz/length,cp[0],cp[1]];
}
