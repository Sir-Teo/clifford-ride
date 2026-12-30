// h is the view heading in the estate (+X east, -Z north), independent
// of the direction the character is facing while strafing or turning.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const tau=Math.PI*2;
export const walkSpeed=2.2,sprintSpeed=5.4;
export function motion(h,side,forward,run){
  const k=(run?sprintSpeed:walkSpeed)/Math.max(1,Math.hypot(side,forward));
  const c=Math.cos(h),s=Math.sin(h);
  return {dx:(side*c+forward*s)*k,dz:(side*s-forward*c)*k};
}
// Accelerate along the requested direction, never carry the player
// sideways through a doorway. Integrate the ramp exactly, including the
// constant-speed portion of a frame that crosses the target speed.
export function locomotion(){
  let speed=0,lastSide=0,lastForward=0;
  function reset(){speed=lastSide=lastForward=0}
  function move(h,side,forward,run,dt){
    const length=Math.hypot(side,forward);
    if(!length){reset();return {dx:0,dz:0}}
    const turn=(side*lastSide+forward*lastForward)/length;
    lastSide=side/length;lastForward=forward/length;
    const goal=(run?sprintSpeed:walkSpeed)*Math.min(length,1);
    // A short first stride keeps taps useful. Reversing plants the foot
    // immediately. Changing the camera angle doesn't restart the stride.
    if(!speed||turn<-.75)speed=Math.min(.52,goal);
    const rate=goal<speed?31:run?23:14;
    const ramp=Math.min(dt,Math.abs(goal-speed)/rate);
    const next=speed+Math.sign(goal-speed)*rate*ramp;
    const average=dt>0?((speed+next)*.5*ramp+goal*(dt-ramp))/dt:0;
    speed=next;
    const v=motion(h,side,forward,run),k=average/goal;
    return {dx:v.dx*k,dz:v.dz*k};
  }
  return {move,reset};
}

// Radial dead zone with a continuous response for lining up with a door.
// Small deviations on a straight push stay on the intended axis.
export function stickAxes(x,y){
  const r=Math.hypot(x,y);
  if(r<=.09)return {a:0,b:0};
  const a=Math.abs(x)<r*.07?0:x,b=Math.abs(y)<r*.07?0:y;
  const k=clamp((r-.09)/.91,0,1)/Math.hypot(a,b);
  return {a:a*k,b:b*k};
}

export function followCamera(clear,cacheKey){
  let reach=0,heading,tilt=0,sprint=0,enclosure,play;
  let lastX=NaN,lastY=NaN,lastZ=NaN,lastDx=NaN,lastDy=NaN,lastDz=NaN,lastLen=-1,lastIn=null,lastKey,cachedLimit=0;
  function reset(h){
    heading=h;
    reach=Infinity;
    tilt=sprint=0;
    play=enclosure=undefined;
    lastLen=-1;
  }
  function follow(body,dt,travel,indoor,look,aspect,zoom,framing=0,calm=false,football=0,shoulderScale=1){
    const {x,y,z,h}=body;
    // Actual travel prevents the view from pumping while pushing against
    // a wall. A shorter extension keeps indoor sight lines clear.
    const speed=dt>0?travel/dt:0;
    const fast=calm?0:clamp((speed-walkSpeed)/(sprintSpeed-walkSpeed),0,1);
    sprint=calm?0:sprint+(fast-sprint)*(1-Math.exp(-dt*8));
    if(Math.abs(fast-sprint)<.001)sprint=fast;
    if(travel>.0001){
      const delta=Math.atan2(body.dx,-body.dz)-heading;
      const angle=delta-tau*Math.round(delta/tau);
      heading+=angle*(1-Math.exp(-dt*(20+fast*5)));
    }
    // Lift the gaze at the school. Keep the eye at walking height, with
    // the top of the gate and the portico emblems clear of the toolbar.
    // Through a real door the walker stays in the same scene. Ease the
    // whole camera rig between its two poses, then clip it to the walls.
    // A reset starts directly at the right distance for a new scene.
    const room=Number(indoor)||0;
    enclosure=enclosure==null?room:enclosure+(room-enclosure)*(1-Math.exp(-dt*7));
    if(Math.abs(room-enclosure)<.001)enclosure=room;
    const outside=1-enclosure;
    // Near the football, look down past the shoulder so the walker
    // can't hide the ball. Clip the wider arm against the same walls.
    play=play==null||indoor?football:play+(football-play)*(1-Math.exp(-dt*6));
    if(Math.abs(football-play)<.001)play=football;
    const target=1.34*enclosure+(1.23+.34*framing-.47*play)*outside;
    const pitch=clamp(look.y-.206+.15*framing-.514*play,-.89,.67);
    const length=((2.35+.12*sprint)*enclosure+(3.65+.34*sprint)*outside)*zoom;
    const scale=Math.min(1,aspect);
    const s=Math.sin(h),c=Math.cos(h);
    const shift=play*(1.03+.16*(1-scale));
    const shoulder=scale*shoulderScale*(.36+.11*outside)+shift;
    const dx=-s*Math.cos(pitch)+c*shoulder/length;
    const dz=c*Math.cos(pitch)+s*shoulder/length;
    const dy=-Math.sin(pitch),anchor=y+target;
    // Shorten instantly at walls, release with damping. In a narrow
    // corner crossfade to an unobstructed eye-height view.
    let limit;
    const state=cacheKey?cacheKey():undefined;
    if(cacheKey&&state===lastKey&&x===lastX&&anchor===lastY&&z===lastZ&&dx===lastDx&&dy===lastDy&&dz===lastDz&&length===lastLen&&indoor===lastIn){
      limit=cachedLimit;
    }else{
      limit=length;
      for(let t=.09;t<length+.12;t+=.09){
        if(!clear(x+dx*t,z+dz*t,anchor+t*dy)){
          limit=Math.max(0,t-.18);break;
        }
      }
      if(cacheKey){lastKey=state;lastX=x;lastY=anchor;lastZ=z;lastDx=dx;lastDy=dy;lastDz=dz;lastLen=length;lastIn=indoor;cachedLimit=limit}
    }
    reach=reach>=limit?limit:reach+(limit-reach)*(1-Math.exp(-dt*6));
    // A neighbour in the next bay can shorten the arm just as much
    // as a classroom wall. Clear the door on narrow phone screens.
    const near=indoor?.93+.07*(1-scale):.49+Math.min(.61,1.14*(1-scale));
    const fade=clamp((reach-near)/(indoor?.24:.61),0,1);
    const eye=anchor+reach*dy+(1-fade)*(1.56-target);
    tilt+=(pitch-tilt)*(1-Math.exp(-dt*22));
    return {x:x+dx*reach,y:eye,z:z+dz*reach,yaw:h-Math.atan2(shift,length)*fade,pitch:tilt,heading,fade,widen:sprint*(2+2*outside)};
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
