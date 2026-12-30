// Preview the same follower used by scooters, then consume exactly that
// decision at the junction. A queued driver must not roll another turn.
import {at} from './road-surface.js';

const AUTO=r=>!r.ramp&&r.c>=2&&r.c<=6&&r.len>12;
const COACH=r=>AUTO(r)&&r.w>=6.4;
export const motorRoad=AUTO;
const direction=(r,d,dir,side)=>{
  const [,,u,v]=at(r,d+.02*dir*side);
  return [u*dir,v*dir];
};

export function planJunction(f,advance,random){
  const {r,d,dir}=f;
  const next={r,d,dir};
  const live=advance(next,r.len+1,f.bus?COACH:AUTO,random,false,next);
  const reverse=live&&next.r===r&&next.dir!==dir;
  if(reverse)next.d=next.exit;
  const a=direction(r,next.exit,dir,-1);
  const b=live?direction(next.r,next.d,next.dir,1):a;
  const angle=Math.atan2(a[1]*b[0]-a[0]*b[1],a[0]*b[0]+a[1]*b[1]);
  // +Z is forward and +X is to the driver's left. Don't indicate on
  // gentle continuations, polygon seams or the wrap of a circular road.
  const side=reverse?1:next.r!==r&&Math.abs(angle)>.49?Math.sign(angle):0;
  const approach=side?(reverse?1.65:f.bus?3.1:Math.abs(angle)>1.7?3.25:4.05):Infinity;
  return {r,dir,exit:next.exit,next:live?next:null,angle,side,approach};
}

// Look one decision ahead. At closely spaced intersections each curve can
// use up to half of the intervening link without cutting the next corner.
function prepare(f,advance,random,previous){
  const p=previous?.following??planJunction(f,advance,random);
  if(!p.next)return p;
  const q=p.following=planJunction({...p.next,bus:f.bus},advance,random);
  const size=f.bus?9:6.5;
  const entry=previous?f.d:f.dir>0?0:f.r.len;
  p.before=Math.min(size,Math.abs(p.exit-entry)/2);
  p.after=Math.min(size,Math.abs(q.exit-p.next.d)/2);
  // 福怡路 doubles back at the end of the two one-way arms.
  // Start the return before the first square vertex on 646.
  if(p.r.i===646&&q.r.i===645&&p.dir===1&&q.dir===1&&p.r.L.length===3){
    p.before=p.r.L[2]-p.r.L[1]+8;
    p.after=8;
    p.fuyiReturn=true;
  }
  // The surveyed fountain loop wraps only 2.3 m after the east
  // entrance. Its seam isn't another turn. Continue the entry arc
  // across zero, leaving half the distance to the first exit clear.
  if(previous?.wrap){
    // No second interpolation at the seam while the entry is active.
    p.before=p.after=0;
  }
  if(f.bus&&p.r.i===455&&q.r.i===458&&q.dir===-1){
    // Start unwinding the coach turn before its nose reaches the
    // parallel row. Leave room behind for the previous junction.
    p.before=Math.min(10,Math.abs(p.exit-entry)/2);
    p.fountainExit=true;
  }
  if(ringEntry(p,q)){
    p.after=Math.min(size,q.next.r.L[3]/2+q.exit-p.next.d);
    p.wrap=true;
  }
  return p;
}

function ringEntry(p,q){
  return p.r.i===458&&q.r.i===455&&q.dir===1&&q.next?.r===q.r&&
    q.exit===q.r.len&&q.next.d===0&&q.r.L[3]>12;
}

export function resetTurns(f){
  f.bend=null;
  f.steer=0;
  f.plan=null;
  f.turn=null;
  f.flashTime=0;
  f.indicating=0;
}

// These five internal survey vertices have no junction decision. Start
// braking as for a signalled turn and let the rear clear before accelerating.
function bendLimit({r,d,bus}){
  let distance;
  switch(r.i){
    case 461:distance=Math.min(Math.abs(d-r.L[1]),Math.abs(d-r.L[9]));break;
    case 458:distance=Math.abs(d-r.L[8]);break;
    case 437:distance=Math.abs(d-r.L[5]);break;
    case 687:distance=Math.abs(d-r.L[4]);break;
    default:return Infinity;
  }
  // Beyond this distance even the fastest traffic is below the envelope.
  return distance<28?Math.sqrt((bus?3.1:3.8)**2+4.2*Math.max(0,distance-5)):Infinity;
}

// Speeds and distances are in metres and seconds. Allow a longer
// approach for a bus, and coast into the turn before its centre line.
export function turnSpeed(f,advance,random){
  const p=f.plan;
  if(!p||p.r!==f.r||p.dir!==f.dir||(p.exit-f.d)*f.dir<0)
    f.plan=prepare(f,advance,random);
  const {exit,side,approach}=f.plan;
  if(f.turn)return f.turn.approach;
  const corner=bendLimit(f);
  if(!side)return corner;
  const d=(exit-f.d)*f.dir;
  const lead=f.plan.fuyiReturn?f.plan.before:f.bus?6:3.8;
  return Math.min(corner,Math.sqrt(approach**2+4.2*Math.max(0,d-lead)));
}

export function travel(f,metres,advance,random){
  for(let n=0;n<8;n++){
    const p=f.plan;
    const remaining=(p.exit-f.d)*f.dir;
    if(f.bend&&Math.abs(f.d-(f.bend.origin??f.bend.next.d))+metres>=f.bend.after)f.bend=null;
    if(f.turn){
      f.turn.left-=Math.min(remaining,metres);
      if(f.turn.left<=0)f.turn=null;
    }
    if(metres<remaining){
      f.d+=metres*f.dir;
      return true;
    }
    if(!p.next)return false;
    metres-=remaining;
    if(p.side)f.turn={side:p.side,approach:p.approach,left:f.bus?7:4.5};
    f.r=p.next.r;f.dir=p.next.dir;f.d=p.next.d;
    if(f.bend?.wrap)f.bend.origin=f.bend.next.d-f.r.len;
    else f.bend=p.after?p:null;
    f.plan=prepare(f,advance,random,p);
    // Keep the active curve, but discard the link to future decisions.
    p.following=null;
    if(metres===0)return true;
  }
  return false;
}

export function turnFlash(f,dt){
  const {side,exit}=f.plan;
  const approach=f.plan.fuyiReturn?f.plan.before+6:Math.max(f.bus?18:13,2.55*f.sp);
  const requested=f.turn?.side??((exit-f.d)*f.dir<=approach?side:0);
  if(f.indicating!==requested){
    f.indicating=requested;
    f.flashTime=0;
  }
  // Both lenses on the same side share a 90 flashes/min clock. Time
  // keeps advancing even while stopped behind a bicycle or pedestrian.
  const on=f.flashTime<1/3;
  f.flashTime=(f.flashTime+dt)%(2/3);
  return on?requested:0;
}
