// Positions are metres east/south, heading clockwise from north, speeds
// in m/s. A parked car stays in the same world as the pedestrian.
import {at,cause,clamp} from './road-surface.js';
import {motorRoad} from './traffic-turns.js';
import {canReverse} from './road-direction.js';
import {movingPose} from './wheels.js';
import {vehicleContact,segmentDistance} from './navigation.js';

export const schoolDrive={x:238.11,z:-307.5,h:Math.PI+.0023};
const toward=(x,y,d)=>x+clamp(y-x,-d,d);
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Survey class 7 covers service streets and short links between them.
// Residents can drive here without admitting through traffic or buses.
export const drivingStreet=r=>r.w>=3.45&&(motorRoad(r)||r.c===7&&!r.ramp&&r.len>0);
// Water still exists under a raised road. Only the surveyed deck over
// that water is usable, including when getting out of a stopped car.
export function drivingWater({waterAt,ground},nearRoad){
  return (x,z)=>{
    const w=waterAt(x,z);
    if(!w)return false;
    if(ground(x,z)<=w.y)return true;
    for(const c of cause){
      if(x<c.x0||x>c.x1||z<c.z0||z>c.z1)continue;
      for(let j=1;j<c.p.length;j++){
        if(segmentDistance(x,z,c.p[j-1],c.p[j])>c.w)continue;
        return !(nearRoad(x,z,drivingStreet)?.e<=0);
      }
    }
    return true;
  };
}
const street=drivingStreet;
const startRoad=r=>street(r)&&r.len>19;
const close=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

// The steering rack has less lock at speed. Integrate at the rear axle
// so turns pivot behind the driver and reversing changes the yaw sign.
export function driveStep(car,dt,{gas,steer,brake,wet},clear,rear=1.35){
  car.throttle=gas;
  // With both axles at rest the steering limit stays constant. Advance
  // the rack once even while the brake holds against the accelerator.
  if(car.v===0&&(brake||!gas)){
    car.brake=!!brake;
    car.steer=toward(car.steer,clamp(steer,-1,1)*.225,dt*(steer?.79:1.21));
    return 0;
  }
  let travel=0;
  const steps=Math.max(1,Math.ceil(dt*120)),t=dt/steps;
  for(let i=0;i<steps;i++){
    const old=car.v,speed=Math.abs(old);
    const opposed=old*gas<0,traction=1-.24*wet;
    car.brake=brake||opposed;
    if(brake||opposed)car.v=toward(old,0,(brake?11:8.7)*traction*t);
    else if(gas){
      const top=(gas>0?19:6.4)*(1-.17*wet)*Math.abs(gas);
      car.v=toward(old,Math.sign(gas)*top,(speed>top?3:5.1-.114*speed)*traction*t);
    }else car.v=toward(old,0,(1.39+.008*speed*speed)*t);
    const lock=Math.min(.225,6.75*traction/(speed*speed+14));
    car.steer=toward(car.steer,clamp(steer,-1,1)*lock,t*(steer?.79:1.21));
    const d=.5*(old+car.v)*t;
    if(!d)continue;
    const h=car.h+d*car.steer,mid=(h+car.h)/2;
    const x=car.x+d*Math.sin(mid)+rear*(Math.sin(h)-Math.sin(car.h));
    const z=car.z-d*Math.cos(mid)-rear*(Math.cos(h)-Math.cos(car.h));
    if(!clear(x,z,h)){
      car.v=0;car.brake=true;
      break;
    }
    travel+=d;
    car.h=h;car.x=x;car.z=z;
  }
  return travel;
}

// Test the two vehicles' side and longitudinal axes. Their heading
// conventions differ because the AI models face +Z.
export function overlaps(x,z,s,c,w,l,other){
  const dx=other.x-x,dz=other.z-z;
  if(Math.abs(dx)>10||Math.abs(dz)>10)return false;
  const a=Math.sin(other.h),b=Math.cos(other.h);
  const cos=Math.abs(s*a-c*b),sin=Math.abs(s*b+c*a);
  const W=other.bus?1.24:.96,L=other.bus?5.3:2.38;
  return Math.abs(s*dx-c*dz)<l+L*cos+W*sin&&Math.abs(c*dx+s*dz)<w+W*cos+L*sin&&
    Math.abs(a*dx+b*dz)<L+l*cos+w*sin&&Math.abs(b*dx-a*dz)<W+w*cos+l*sin;
}

export function driver({model,nearRoad,clearFoot,blocked,inWater,ground,lift,surf,veh,trafficOffset,access,trunk,apronSurface}){
  let car,active=false,orbit=0,tilt=0,hold=0,arm=7.65,yaw=0;
  let width=model.halfWidth,length=model.halfLength,offsets=[0,length-.78,.78-length];
  let spec,apron,departure,underTree=false;
  function nearby(p,ray){
    if(active)return;
    const target=access?.nearby(p,car,ray);
    if(target||ray)return target;
    // The longer return distance for the last car still stops at walls.
    if(car&&close(p,car)<8&&(!access?.reachable||access.reachable(p,car.x,car.z,car)))return car;
  }
  // A disc centred on a sample, with radius equal to the unused lane
  // margin, is inside that same constant-width road capsule. Reuse only
  // this proof. Walls, trees, vehicles and water still run every substep.
  const margins=Array.from({length:3},()=>({x:0,z:0,r2:0}));
  function insideRoad(x,z,cache){
    if((x-cache.x)**2+(z-cache.z)**2<cache.r2)return true;
    const n=nearRoad(x,z,street);
    if(!n||n.e>.24)return false;
    if(!n.r.widths){
      cache.x=x;cache.z=z;cache.r2=(.24-n.e)**2;
    }
    return true;
  }
  function clear(x,z,h,advance=false,traffic=veh){
    const s=Math.sin(h),c=Math.cos(h);
    let inLane=true;
    for(let i=0;i<offsets.length;i++){
      const o=offsets[i],X=x+o*s,Z=z-o*c;
      // Kerbside bays and forecourts lie outside the road graph. Allow
      // manoeuvring there until both axles are on a motor road.
      // The market loading aisle connects directly to its road. Accept
      // each probe on that surveyed surface in either direction.
      if(!insideRoad(X,Z,margins[i])){
        // A turn within the parking court can cross the bay line more
        // than once. Release the starting clearance on the street.
        inLane=false;
        if(!apronSurface?.(X,Z)&&(!apron||(X-apron.x)**2+(Z-apron.z)**2>apron.range))return false;
      }
      // The circular probes should end at the bumper, not beyond it.
      const radius=apron&&o!==0?Math.min(width,.91):width+.043;
      if(blocked(X,Z)||inWater(X,Z)||!clearFoot(X,Z,radius,i))return false;
    }
    for(const f of traffic)if(f.x!=null&&overlaps(x,z,s,c,width+.065,length+.075,f))return false;
    if(inLane&&advance&&apron&&(x-apron.x)**2+(z-apron.z)**2>9)apron=null;
    return true;
  }
  // A drive from the aerial map starts in the nearest unobstructed lane.
  // Look both ways along each candidate street before trying a wider ring.
  function start(pos,onFoot){
    // A walker already tried the door. Only aerial Drive can resume
    // the last car directly, without a pedestrian path to its seat.
    const returning=car&&close(pos,car)<8;
    if(!onFoot&&returning)return car;
    // The previous body does not join the parking grid until a new
    // seat is selected. Don't spawn a second car through it or its fence.
    const available=p=>clear(p.x,p.z,p.h)&&(!returning||
      ((spec?.quick||close(p,car)>length+2.8)&&(!access?.reachable||access.reachable(pos,p.x,p.z,p))));
    if(close(pos,schoolDrive)<2&&available(schoolDrive))return schoolDrive;
    const seen=new Set();
    let best,distance=Infinity;
    for(const radius of [0,18,43,85,150,260,440]){
      for(let i=0;i<(radius?16:1);i++){
        const angle=i*Math.PI/8;
        const n=nearRoad(pos.x+radius*Math.sin(angle),pos.z+radius*Math.cos(angle),startRoad);
        if(!n||seen.has(n.r))continue;
        seen.add(n.r);
        const {r}=n;
        for(const delta of [0,4,-4,8,-8,14,-14,21,-21,32,-32]){
          const d=clamp(n.at+delta,3.2,r.len-3.2);
          const [x,z,tx,tz]=at(r,d);
          for(const dir of canReverse(r,d)?[1,-1]:[1]){
            const h=Math.atan2(tx*dir,-tz*dir);
            const offset=trafficOffset(r,z,Math.min(3.1,r.w*.222),x,dir,d);
            for(const o of [offset,Math.min(1.7,offset),0]){
              const p={x:x-dir*tz*o,z:z+dir*tx*o,h};
              const score=close(pos,p)+Math.abs(offset-o)*1.6+
                (pos.h==null?0:1.8*(1-Math.cos(h-pos.h)));
              if(score>=distance||!available(p))continue;
              best=p;distance=score;
            }
          }
        }
      }
      if(best)return best;
    }
  }
  // Give cross traffic room to stop even when the driver parks at an
  // angle. Project the two ends of the player car onto the other lane.
  function speedLimit(f,fx,fz,wet){
    const dx=car.x-f.x,dz=car.z-f.z;
    if(Math.abs(dx)>28||Math.abs(dz)>28)return Infinity;
    const ahead=dx*fx+dz*fz;
    if(ahead<=0||ahead>=27)return Infinity;
    const s=Math.sin(car.h),c=-Math.cos(car.h);
    const along=Math.abs(fx*s+fz*c),side=Math.abs(fz*s-fx*c);
    if(Math.abs(dx*fz-dz*fx)>=(f.bus?1.24:.96)+length*side+width*along+.07)return Infinity;
    const gap=ahead-(f.bus?5.3:2.38)-length*along-width*side;
    return Math.max(0,(gap-1.28-wet*1.2)*.85);
  }
  function pose(travel,night,dt,support){
    const {x,z,h}=car;
    if(travel||car.y==null){
      const fit=movingPose(x,z,Math.sin(h),-Math.cos(h),model.axles,ground,lift);
      car.y=surf(x,z)+fit.rise;
      car.pitch=fit.pitch;car.bank=fit.bank;
      // Fade the difference between a parked triangle fit and the cheaper
      // rolling sample as the footprint leaves its bay. Reversing back
      // within the bay restores the same contact, even on a slope.
      if(support){
        departure={x,z,y:support.y-car.y,pitch:support.pitch-car.pitch,bank:support.bank-car.bank};
      }
      if(departure){
        const d=Math.hypot(x-departure.x,z-departure.z)/length;
        if(d>=1)departure=null;
        else{
          const w=(1-d)*(1-d)*(1+2*d);
          car.y+=departure.y*w;car.pitch+=departure.pitch*w;car.bank+=departure.bank*w;
        }
      }
    }
    model.lighting.parked=!active;
    model.update({...car,travel,night,dt});
  }
  function enter(player,pos,night,ray,requireCar=false){
    if(active)return false;
    let target=pos===player&&nearby(pos,ray);
    if(pos.drive&&pos!==player){
      // A pickup bookmark can recover an original parked body. Never
      // take a passing car or a neighbour when that bay is now empty.
      const match=nearby({...pos,y:surf(pos.x,pos.z)});
      if(match?.parked&&close(match,pos)<.002)target=match;
    }
    // A passing car can leave reach between the HUD update and the tap.
    // Never substitute a quick start for an explicit Get in action.
    if((ray||requireCar)&&!target)return false;
    const previous=apron;apron=null;
    const spot=target||start(pos,pos===player);
    if(!spot){apron=previous;return false}
    if(spot===car)apron=previous;
    else if(access){
      departure=null;
      if(car&&(!spec.quick||target))access.leave(car,spec,length);
      spec=target?access.take(spot):access.starter();
      model.select(target?spec:undefined);
      width=model.halfWidth;length=model.halfLength;
      offsets=[0,length-.91,.91-length];
      if(target){
        const n=nearRoad(spot.x,spot.z,street);
        apron={x:spot.x,z:spot.z,range:Math.max(22,(n?.d??34)+12)**2};
      }
    }
    car={x:spot.x,z:spot.z,h:spot.h,k:spec?.k??0,v:spot.v??0,steer:0,throttle:0,brake:false};
    active=model.root.visible=true;
    orbit=tilt=hold=0;arm=7.65;yaw=car.h;underTree=false;
    if(target&&trunk){
      // Start from a clear rear quarter when a tree is directly behind
      // the bay. The ordinary follow spring takes over on departure.
      for(const angle of [0,.55,-.55,.96,-.96,1.32,-1.32]){
        const s=Math.sin(car.h+angle),c=Math.cos(car.h+angle);
        let clear=true,leaves=false;
        for(let d=1.8;d<=10.6;d+=.62){
          const x=car.x-s*d,z=car.z+c*d;
          if(trunk(x,z)||blocked(x,z)){clear=false;break}
          // At eye height, the edges of the view can sit inside a
          // flowering crown even when its trunk misses the centre.
          if(!leaves&&d>=4)leaves=trunk(x+1.2*c,z+1.2*s,true)||trunk(x-1.2*c,z-1.2*s,true);
        }
        if(clear&&(!underTree||!leaves)){
          orbit=angle;hold=.6;underTree=!!leaves;
          if(!underTree)break;
        }
      }
    }
    pose(0,night,0,spot.support);
    Object.assign(player,{x:car.x,y:car.y,z:car.z,h:car.h,dx:0,dz:0,v:car.v,tunnel:null,on:nearRoad(car.x,car.z,street)});
    return true;
  }
  function park(){
    if(!active)return;
    car.brake=false;car.v=car.steer=car.throttle=0;
    active=false;pose(0,0,0);
  }
  function exit(player){
    if(!active)return false;
    const {x,z,h}=car,s=Math.sin(h),c=Math.cos(h);
    const door=Math.max(1.61,width+.59),end=Math.max(3.19,length+.61);
    // Try beside the front doors first, then the back doors and bumpers.
    for(const [side,along] of [[door,.44],[-door,.44],[door+.11,-1],[-door-.11,-1],[0,-end],[0,end],[door,1.4],[-door,1.4],[door,-1.7],[-door,-1.7],[.85,end],[-.85,end],[.85,-end],[-.85,-end]]){
      const X=x+c*side+s*along,Z=z+s*side-c*along;
      if(!clearFoot(X,Z,.36)||blocked(X,Z)||inWater(X,Z))continue;
      const y=surf(X,Z);
      if(Math.abs(y-car.y)>.62||veh.some(v=>v.x!=null&&vehicleContact(X,Z,v)))continue;
      // Check from the proposed standing point back to the seat.
      // An empty patch behind a railing is not a working door.
      if(access?.reachable&&!access.reachable({x:X,y,z:Z},x,z,car))continue;
      park();
      Object.assign(player,{x:X,z:Z,h,y,dx:0,dz:0,v:0,tunnel:null,on:nearRoad(X,Z)});
      return true;
    }
    return false;
  }
  // Traffic poses are fixed during one driveStep. Bound the entire
  // swept centre, including the yaw about the rear axle, once per frame.
  const candidates=[];
  const canAdvance=(x,z,h)=>clear(x,z,h,true,candidates);
  function move(player,dt,axes,night){
    const rear=model.axles?.rear??1.35;
    if(car.v||axes.gas){
      const reach=10+dt*(Math.abs(car.v)+5.1*dt)*(1+.225*rear);
      let n=0;
      for(const f of veh){
        const x=f.x;
        if(x!=null&&Math.abs(x-car.x)<=reach&&Math.abs(f.z-car.z)<=reach)candidates[n++]=f;
      }
      candidates.length=n;
    }
    const d=driveStep(car,dt,axes,canAdvance,rear);
    pose(d,night,dt);
    if(!d&&player.v===car.v){player.dx=player.dz=0;return}
    const dx=car.x-player.x,dz=car.z-player.z;
    Object.assign(player,{x:car.x,z:car.z,h:car.h,y:car.y,v:car.v,dx,dz,on:nearRoad(car.x,car.z,street)});
    player.dist+=Math.abs(d);
  }
  function orbitBy(dx,dy){
    underTree=false;
    orbit=turn(orbit+dx*.005);tilt=clamp(tilt+dy*.0035,-.18,.55);hold=.96;
  }
  // While stopped, the camera arm may still be easing. Its obstruction
  // distance only depends on the ray and static terrain/buildings.
  let eyeX,eyeY,eyeZ,eyeAngle,eyeRange,limit;
  function camera(dt,aspect,zoom){
    hold=Math.max(0,hold-dt);
    if(!hold&&Math.abs(car.v)>.3){
      orbit*=Math.exp(-dt*3.6);tilt*=Math.exp(-dt*3.6);
    }
    yaw+=turn(car.h-yaw)*(1-Math.exp(-dt*8.8));
    const a=yaw+orbit,s=Math.sin(a),c=Math.cos(a);
    // If every open angle was leafy, start below the canopy. Release
    // the arm through its usual spring when the driver pulls away.
    if(Math.abs(car.v)>.3)underTree=false;
    // A narrow screen needs the full arm to fit the rear bumper.
    const portrait=Math.max(0,1-aspect);
    const tuck=underTree?2.5*Math.max(0,1-2*portrait):0;
    const desired=(7.65-tuck+Math.abs(car.v)*.092+portrait*3.1)*zoom;
    if(car.x!==eyeX||car.y!==eyeY||car.z!==eyeZ||a!==eyeAngle||desired!==eyeRange){
      eyeX=car.x;eyeY=car.y;eyeZ=car.z;eyeAngle=a;eyeRange=limit=desired;
      let treeAt=5.6;
      for(let d=1.8;d<desired;d+=.36){
        const x=car.x-s*d,z=car.z+c*d;
        if(blocked(x,z)||ground(x,z)>car.y+1.9+d*.23){limit=d-.5;break}
        // Keep the eye clear of low branches while the view swings out
        // of a bay. Ignore the trees by the doors to avoid a close zoom.
        if(trunk&&d>=treeAt){
          if(trunk(x,z)){limit=d-.8;break}
          treeAt=d+1;
        }
      }
    }
    arm=Math.min(limit,arm+(limit-arm)*(1-Math.exp(-dt*5)));
    const x=car.x-s*arm,z=car.z+c*arm;
    const y=Math.max(ground(x,z)+1.01,car.y+1.54+arm*(.246+tilt));
    return {x,y,z,tx:car.x+s*3.3,ty:car.y+1.1,tz:car.z-c*3.3};
  }
  return {enter,nearby,move,park,exit,orbitBy,camera,clear,speedLimit,get active(){return active},get car(){return car},
    get actor(){return car&&model.lighting}};
}
