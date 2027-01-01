// Running and jumping. The stick is relative to the camera and the body
// turns to face where it is going. Metres east/south, headings clockwise
// from north, heights in metres. The caller resolves walls in between.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const pace={walk:1.75,jog:3.9,sprint:7.1};
const gravity=15.5,leap=5.35,step=.38;
export const jumpHeight=leap*leap/(2*gravity);

export function mover(){
  return {vx:0,vz:0,vy:0,h:0,air:false,since:0,asked:9,landed:0,lean:0,wind:1};
}
// yaw is the camera's heading. side and forward are -1..1.
// Returns the distance to try this frame. Call land() after the walls.
export function push(m,dt,{side=0,forward=0,yaw=0,sprint=false,walk=false,jump=false}){
  const size=Math.min(1,Math.hypot(side,forward));
  m.asked=jump?0:m.asked+dt;
  // Breath lasts about nine seconds and comes back in five. Nobody stops
  // dead when it runs out, they fall back to a jog.
  const fast=sprint&&size>.5&&m.wind>0&&!m.spent;
  m.wind=clamp(m.wind+(fast?-dt/9:dt/5),0,1);
  if(m.wind===0)m.spent=true;else if(m.wind>.3)m.spent=false;
  const top=size*(fast?pace.sprint:walk||size<.45?pace.walk/Math.max(size,.45)*.9:pace.jog);
  const a=yaw+Math.atan2(side,forward),tx=size?Math.sin(a)*top:0,tz=size?-Math.cos(a)*top:0;
  // Feet push harder than they can steer in mid-air.
  const rate=m.air?3.2:size?fast?15:18:23,dx=tx-m.vx,dz=tz-m.vz,d=Math.hypot(dx,dz);
  const k=d?Math.min(1,rate*dt/d):0;
  if(!m.air||size){m.vx+=dx*k;m.vz+=dz*k}
  if(size){
    const off=wrap(a-m.h),turnBy=off*(1-Math.exp(-dt*(m.air?3:12)));
    m.h=wrap(m.h+turnBy);
    m.lean+=(clamp(-turnBy/Math.max(dt,1e-3)*.03,-.16,.16)*(top/pace.sprint)-m.lean)*(1-Math.exp(-dt*9));
  }else m.lean*=Math.exp(-dt*9);
  // A press just before landing or just after an edge still counts.
  if(m.asked<.13&&(!m.air||m.since<.11&&m.vy<=0)){
    m.vy=leap;m.air=true;m.since=1;m.asked=9;m.jumped=true;
  }
  return [m.vx*dt,m.vz*dt];
}
// Give back what a wall took, so speed and animation match the ground covered.
export function met(m,dt,dx,dz){
  if(!dt)return;
  const vx=dx/dt,vz=dz/dt;
  if(Math.hypot(vx,vz)<Math.hypot(m.vx,m.vz)-.02){m.vx=vx;m.vz=vz}
}
// floor is the surface under the feet now. Returns the new height.
export function land(m,dt,y,floor){
  m.landed=Math.max(0,m.landed-dt*3.4);
  if(!m.air){
    if(floor>=y-step)return y+(floor-y)*(1-Math.exp(-dt*26));
    m.air=true;m.since=0;m.vy=0;m.jumped=false;
  }
  m.since+=dt;
  const v=m.vy;
  m.vy-=gravity*dt;
  y+=(v+m.vy)/2*dt;
  if(y<=floor&&m.vy<=0){
    m.landed=clamp(-m.vy/9,0,1);
    m.air=false;m.vy=0;m.since=0;
    return floor;
  }
  return y;
}

// The top of a parked body in its own axes: bonnet, screen, roof, tail.
// u across, v towards the nose. Null outside it.
export function bodyTop(u,v,{width=.9,length=2.3,roof=1.44,deck=.94}={}){
  if(Math.abs(u)>width||Math.abs(v)>length)return null;
  const front=length*.44,back=-length*.72,ease=x=>x*x*(3-2*x);
  if(v>front)return deck;
  if(v<back)return roof>1.7?roof:deck+.05;
  const a=clamp((front-v)/.72,0,1),b=roof>1.7?1:clamp((v-back)/.5,0,1);
  return deck+(roof-deck)*ease(Math.min(a,b));
}
// Solid from the ground, something to stand on from above.
export const clears=(y,top)=>top!=null&&y>=top-step;
