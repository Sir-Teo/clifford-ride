// h is the view heading in the estate (+X east, -Z north), independent
// of the direction the character is facing while strafing or turning.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const tau=Math.PI*2;
export function motion(h,side,forward,run){
  const k=(run?4.2:1.8)/Math.max(1,Math.hypot(side,forward));
  const c=Math.cos(h),s=Math.sin(h);
  return {dx:(side*c+forward*s)*k,dz:(side*s-forward*c)*k};
}
export function followCamera(clear){
  let reach=0,heading,tilt=0;
  function reset(h){
    heading=h;
    reach=Infinity;
    tilt=0;
  }
  function follow(body,dt,travel,indoor,look,aspect,zoom,framing=0){
    const {x,y,z,h}=body;
    if(travel>.0001){
      const delta=Math.atan2(body.dx,-body.dz)-heading;
      const angle=delta-tau*Math.round(delta/tau);
      heading+=angle*(1-Math.exp(-dt*18));
    }
    // Lift the gaze at the school. Keep the eye at walking height, with
    // the top of the gate and the portico emblems clear of the toolbar.
    const target=indoor?1.34:1.23+.34*framing;
    const pitch=clamp(look.y-.206+.15*framing,-.89,.67);
    const length=(indoor?2.35:3.65)*zoom;
    const scale=Math.min(1,aspect);
    const s=Math.sin(h),c=Math.cos(h);
    const shoulder=scale*(indoor?.36:.47);
    const dx=-s*Math.cos(pitch)+c*shoulder/length;
    const dz=c*Math.cos(pitch)+s*shoulder/length;
    const dy=-Math.sin(pitch),anchor=y+target;
    // Shorten instantly at walls, release with damping. In a narrow
    // corner crossfade to an unobstructed eye-height view.
    let limit=length;
    for(let t=.09;t<length+.12;t+=.09){
      if(!clear(x+dx*t,z+dz*t,anchor+t*dy)){
        limit=Math.max(0,t-.18);break;
      }
    }
    reach=reach>=limit?limit:reach+(limit-reach)*(1-Math.exp(-dt*6));
    // In portrait a near shoulder can fill the whole doorway. Move to
    // eye height sooner when backing up to an indoor wall or display.
    const near=indoor?Math.min(.91,.49+.81*(1-scale)):.49;
    const fade=clamp((reach-near)/(1.1-near),0,1);
    const eye=anchor+reach*dy+(1-fade)*(1.56-target);
    tilt+=(pitch-tilt)*(1-Math.exp(-dt*22));
    return {x:x+dx*reach,y:eye,z:z+dz*reach,yaw:h,pitch:tilt,heading,fade};
  }
  return {reset,follow};
}

// A close-up can put the camera right against the back wall. Find the
// nearest patch on the same level that fits a walker and a trailing view.
// Preserve the photographic heading and prefer walking along the aisle.
export function roomStart(start,h){
  const {floor,x,z}=start,s=Math.sin(h),c=Math.cos(h);
  const test=(x,z)=>{
    if(!floor.safe(x,z))return false;
    for(let i=1;i<=13;i++){
      const t=i*.17;
      if(!floor.clear(x+(c*.15-s)*t,z+(s*.15+c)*t))return false;
    }
    return true;
  };
  if(test(x,z))return start;
  for(let n=1;n<=14;n++){
    const d=.21*n;
    for(let i=0;i<12;i++){
      const a=h+Math.ceil(i/2)*(i%2?1:-1)*Math.PI/6;
      const X=x+d*Math.sin(a),Z=z-d*Math.cos(a);
      if(test(X,Z))return {...start,x:X,z:Z};
    }
  }
  return start;
}
