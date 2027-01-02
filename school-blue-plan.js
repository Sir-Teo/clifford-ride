// Plan of the blue court. The April 2019 community photograph shows two
// tall storeys, a bowed arcade with a stair inside it and a raised roof
// over each side. See docs/kindergarten.md for what is seen or inferred.
export const court={west:343,east:364.4,north:-55,south:-32};
// Gallery walls behind the court. The galleries are open to the yard.
export const hall={west:338,east:368.6,north:-59.2,south:-27.8};
export const passage=[345.2,347.8],notch=[360.5,364.4];
export const sides={x:353.7,sx:351.75,z:-43.5};
// The bow springs from both west corners. s runs south along the arc,
// d is the depth behind it. All in metres.
const sag=2.2,half=(court.south-court.north)/2;
export const R=(half*half+sag*sag)/(2*sag),xc=court.west+sag-R,zc=(court.north+court.south)/2;
export const reach=R*Math.asin(half/R);
export const at=(s,d)=>[xc+(R-d)*Math.cos(s/R),zc+(R-d)*Math.sin(s/R)];
export const along=(x,z)=>[R*Math.atan2(z-zc,x-xc),R-Math.hypot(x-xc,z-zc)];
export const bay=4.2,piers=[-2.5,-1.5,-.5,.5,1.5,2.5].map(k=>k*bay);
// Heights above the court floor.
export const first=4.3,eave=9.25,lintel=10.25,band=1.05;
// Four wide steps to a landing, then a flight each way with a landing.
export const stair={mouth:-1.15,landing:.6,width:1.7,
  outer:.6,inner:2.1,run:[1.7,5.18,6.6,10.08]};
const mix=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t));
export function flight(s){
  const [a,b,c,d]=stair.run,u=Math.abs(s),mid=stair.landing+(first-stair.landing)/2;
  return u<b?mix(stair.landing,mid,(u-a)/(b-a)):mix(mid,first,(u-c)/(d-c));
}
export const steps=d=>stair.landing*Math.max(0,Math.min(1,(d-stair.mouth)/.99));
// Round columns behind the bands. [x,z] on all four sides.
export const columns=[
  ...[341.1,344.85,348.2,360.2,363.85].map(x=>[x,court.north-.5]),
  ...[341.1,346.35,357.2].map(x=>[x,court.south+.5]),
  ...[-52,-47.4,-39.6,-35].map(z=>[court.east+.5,z]),
  ...[-8.4,-4.2,0,4.2,8.4].map(s=>at(s,2.62))
];
export const portals=[[sides.x,court.north,0],[sides.sx,court.south,Math.PI]];

export const inHall=(x,z)=>x>=hall.west&&x<=hall.east&&z>=hall.north&&z<=hall.south;
// Walking upstairs. Kept apart from the yard because both floors overlap.
const strip=(s,d,pad)=>d>stair.outer+pad&&d<stair.inner-pad;
function gallery(x,z,r){
  if(x<hall.west+r||x>hall.east-r||z<hall.north+r||z>hall.south-r)return false;
  if(columns.some(([a,b])=>(x-a)**2+(z-b)**2<(r+.17)**2))return false;
  if(z<court.north-r||z>court.south+r||x>court.east+r)return true;
  if(x>court.west+3)return false;
  const [s,d]=along(x,z);
  return d>(Math.abs(s)>stair.run[3]?stair.outer:stair.inner+.18)+r;
}
export function blueCourtWalk(ground){
  const base=ground(353,-40)+.081;
  const near=(x,z)=>inHall(x,z);
  const climb=(x,z,feet)=>{
    const [s,d]=along(x,z),u=Math.abs(s),t=stair;
    if(x>court.west+3.6||u>t.run[3]+.5)return;
    if(u<=t.width&&d>=t.mouth&&d<t.inner){
      const h=steps(d);
      return feet==null||feet>base+2.2?undefined:h;
    }
    if(d<=t.outer||d>=t.inner||u<t.run[0]-.01||u>t.run[3])return;
    const h=flight(s);
    // Below the upper flight there is headroom for a walker in the yard.
    return feet!=null&&feet>base+h-.75?h:undefined;
  };
  function level(x,z,feet){
    if(!near(x,z))return;
    const h=climb(x,z,feet);
    if(h!=null)return base+h;
    if(feet>base+first-.75&&gallery(x,z,-.2))return base+first;
  }
  function pass(x,z,eye,feet){
    if(!near(x,z))return feet>base+first-.75&&feet<base+first+2&&eye==null&&
      x>hall.west-1&&x<hall.east+1&&z>hall.north-1&&z<hall.south+1?false:undefined;
    const up=feet>base+first-.75;
    if(eye!=null){
      // Follow through the open yard, never through the floor or roof.
      if(!(feet>base+.3))return;
      if(eye>base+8.7||eye<base+.3)return false;
      if(gallery(x,z,-.1))return eye>base+first+.3||eye<base+first-.55;
      return true;
    }
    const [s,d]=along(x,z),u=Math.abs(s),t=stair,r=.3;
    if(x<court.west+3.6){
      const h=climb(x,z,feet);
      if(h!=null&&!(up&&u>t.run[3]))
        return u<t.width?u<t.width-r||strip(s,d,r):strip(s,d,r);
    }
    return up?gallery(x,z,r):undefined;
  }
  return {level,pass,base};
}
