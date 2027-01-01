// Getting into and out of a car in under a second. The body follows a few
// key poses written for the left front door of a saloon, fitted to the
// width and seat height of the actual car and mirrored for the right.
import {carDoors,frontDoor,seatHeight} from './car-door.js';
import {residents} from './residents.js';

const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const lerp=(a,b,t)=>a+(b-a)*t;
export const boardTime=.88,stepOutTime=.84,calmTime=1.5;

// One row: time, then the hips (x out from the car's middle, height, z
// ahead), pitch, yaw, roll, curl of the back, head pitch and yaw. Then
// each foot: x, ankle height, z, pitch, yaw. Then each wrist: x, height,
// z and how firmly it is placed. w is half the car's width, s the seat
// height, H the standing hip height and a the ankle height.
function inKeys(w,s,H,a){
  return [
    [0, w+.45,H-.01,-.44, .05,-1.05,0,.06,.2,-.1,  w+.46,a,-.3,0,-.95, w+.55,a,-.58,0,-1.2,  w+.5,.85,-.1,0, w+.14,.87,-.22,.2],
    [.17, w+.42,H-.03,-.42, .12,-1,0,.1,.3,-.1,  w+.46,a,-.3,0,-.95, w+.55,a,-.58,0,-1.2,  w+.45,.9,0,.1, w+.04,.87,-.2,1],
    [.4, w+.47,H-.03,-.44, .08,-.85,.02,.1,.24,-.1,  w+.48,a,-.28,0,-.7, w+.5,a+.1,-.45,.3,-.8,  w+.62,1,.16,.75, w+.6,.87,-.02,.9],
    [.57, w+.2,H-.08,-.34, .34,-.5,.2,.3,.05,.1,  w+.4,a,-.14,.05,-.45, w-.22,.46,.18,.1,-.2,  w+.6,1.02,.22,1, w-.28,.92,.2,.55],
    [.75, w-.38,s+.08,-.18, .2,-.12,.26,.3,-.1,.12,  w+.08,.34,.14,.35,-.1, w*.28,.27,.44,-.1,0,  w+.3,.86,.3,.9, w*.4-.15,.95,.3,1],
    [1, w*.4,s,-.16, -.24,0,0,.16,.06,0,  w*.4+.1,.26,.46,-.2,.05, w*.4-.1,.26,.48,-.2,-.05,  w*.4+.17,.96,.3,1, w*.4-.17,.96,.3,1]
  ];
}
function outKeys(w,s,H,a){
  const sit=inKeys(w,s,H,a).at(-1).slice();sit[0]=0;
  return [sit,
    [.2, w*.42,s+.02,-.14, -.06,.22,.06,.18,0,.25,  w-.02,.38,.28,.1,.3, w*.4-.1,.26,.46,-.1,0,  w+.1,.86,.3,1, w*.4-.17,.96,.3,.9],
    [.42, w-.3,s+.1,-.14, .3,.55,.2,.3,-.15,.25,  w+.3,a,.06,0,.6, w*.34,.27,.36,0,.2,  w+.52,1,.24,1, w-.3,.9,.16,.5],
    [.63, w+.14,H-.11,-.2, .3,.6,.1,.24,-.1,.1,  w+.34,a,.06,0,.6, w-.1,.42,.06,.25,.5,  w+.58,1,.2,.9, w+.05,.95,-.1,.3],
    [.82, w+.42,H-.03,-.4, .1,.15,0,.1,.1,-.35,  w+.5,a,-.28,0,.3, w+.34,a+.03,-.5,.1,.2,  w+.52,.9,.06,.9, w+.3,.85,-.3,0],
    [1, w+.5,H-.01,-.42, .02,0,0,.04,.05,0,  w+.6,a,-.38,0,.08, w+.4,a,-.46,0,-.08,  w+.7,.85,-.3,0, w+.3,.85,-.3,0]
  ];
}
// Cubic through the rows with slopes that never overshoot a planted foot.
export function sampleKeys(rows,t,out){
  t=Math.min(1,Math.max(0,t));
  let i=0;
  while(i<rows.length-2&&rows[i+1][0]<t)i++;
  const a=rows[i],b=rows[i+1],p=rows[i-1],n=rows[i+2],h=b[0]-a[0],f=(t-a[0])/h;
  const f2=f*f,f3=f2*f;
  for(let k=1;k<a.length;k++){
    const d=(b[k]-a[k])/h,u=p?(a[k]-p[k])/(a[0]-p[0]):0,v=n?(n[k]-b[k])/(n[0]-b[0]):0;
    const m0=p&&u*d>0?2*u*d/(u+d):0,m1=n&&v*d>0?2*v*d/(v+d):0;
    out[k-1]=(2*f3-3*f2+1)*a[k]+(f3-2*f2+f)*h*m0+(3*f2-2*f3)*b[k]+(f3-f2)*h*m1;
  }
  return out;
}

// One person at one door. The caller moves time along.
function passage(avatar,doors,ground){
  const row=new Float64Array(27),act={weight:0,body:new Float64Array(9),feet:new Float64Array(10),hands:new Float64Array(8),
    x:0,y:0,z:0,h:0,distance:0,shade:1};
  const grip={x:0,z:0};
  let car,side,rows,leaf,out,from,stand,lead,root;
  // left: +1 at the car's left door, -1 at its right.
  const world=(lx,lz)=>{
    const s=Math.sin(car.h),c=Math.cos(car.h);
    return {x:car.x-c*lx*side+s*lz,z:car.z-s*lx*side-c*lz};
  };
  function begin(target,doorSide,leaving,place,mesh){
    car=target;side=doorSide<0?1:-1;out=leaving;root=mesh;
    const w=car.halfWidth??.95,k=avatar.scale,J=avatar.motion.J;
    const roof=mesh?doors.roofOf(mesh):car.roof??1.46;
    act.seat=seatHeight(roof);
    rows=(out?outKeys:inKeys)(w,act.seat,J[1]*k,J[49]*k);
    // Vans sit further forward, the coupe further back.
    const door=frontDoor(car.k),shift=door.z0+.3;
    for(const row of rows)for(const n of [3,12,17,22,26])row[n]+=shift;
    leaf=mesh&&doors.open(mesh,side,w,act.seat,door);
    leaf?.swing(0);
    act.fade=1;
    const spot=world(out?w+.5:w+.45,shift-.43);
    stand={...spot,h:out?car.h:car.h+side*1.05};
    from=place;
    lead=0;
    if(out){
      // Finish exactly where the game puts the walker.
      if(place){
        // Turn the last step towards it.
        const s=Math.sin(car.h),c=Math.cos(car.h),X=place.x-stand.x,Z=place.z-stand.z;
        const dx=-(X*c+Z*s)*side,dz=X*s-Z*c;
        rows.slice(-2).forEach((row,i)=>{for(const n of [1,10,15,20,24]){row[n]+=dx*(i?1:.45);row[n+2]+=dz*(i?1:.45)}});
        Object.assign(stand,place);
      }
    }else if(place){
      const d=Math.hypot(place.x-stand.x,place.z-stand.z);
      lead=Math.min(.3,d/5.2);
    }
    act.x=out?stand.x:from?.x??stand.x;act.z=out?stand.z:from?.z??stand.z;
    act.h=out?stand.h:from?.h??stand.h;act.y=from?.y??ground?.(act.x,act.z)??car.y;
    act.weight=0;
    avatar.act=act;
  }
  // t runs from 0 to 1 over the whole passage.
  function pose(t,seconds){
    const walk=lead/seconds,q=out?t:Math.max(0,(t-walk)/(1-walk));
    if(!out){
      // Cover the last steps to the door on foot, turning on the way.
      const f=walk?Math.min(1,t/walk):1,g=f*(2-f)*.35+f*.65,x=act.x,z=act.z;
      if(from){
        act.x=lerp(from.x,stand.x,g);act.z=lerp(from.z,stand.z,g);
        const way=Math.hypot(stand.x-from.x,stand.z-from.z)>.5?Math.atan2(stand.x-from.x,from.z-stand.z):stand.h;
        const turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
        act.h=turn(turn(from.h,way,ease(f*2.2)),stand.h,ease(f*1.7-.7));
        act.y=lerp(from.y,ground?.(stand.x,stand.z)??from.y,g);
      }else{act.x=stand.x;act.z=stand.z;act.h=stand.h}
      act.distance=Math.hypot(act.x-x,act.z-z);
      act.weight=walk?ease((t/walk-.55)/.6+q*3):ease(q/.14);
    }else{act.weight=1-ease((t-.86)/.14);act.distance=0}
    sampleKeys(rows,q,row);
    // Ease the door around the hand that moves it.
    const k=out?ease((t-.06)/.26)*(1-ease((t-.72)/.2)):ease((q-.17)/.24)*(1-ease((q-.79)/.2));
    leaf?.swing(k);
    // No door to open on this car: fade through the bodywork.
    if(!leaf)act.fade=out?ease((t-.3)/.3):1-ease((q-.5)/.25);
    if(!out&&q<.42&&q>.1&&leaf){
      leaf.handle(k,grip);
      row[23]=lerp(row[23],grip.x+.03,ease((q-.1)/.07)*(1-ease((q-.34)/.08)));
      row[25]=lerp(row[25],grip.z,ease((q-.1)/.07)*(1-ease((q-.34)/.08)));
    }
    act.shade=ease((row[0]-(car.halfWidth??.95)*.6)/.4);
    place();
  }
  // From the door's own axes to the walker's.
  const point=(x,y,z,o,i)=>{
    const s=Math.sin(car.h),c=Math.cos(car.h),k=1/avatar.scale,w=car.halfWidth??.95;
    const X=car.x-c*x*side+s*z-act.x,Z=car.z-s*x*side-c*z-act.z;
    // Feet outside stand on the kerb or the road, not at the wheels' level.
    const level=ease((x-w+.25)/.4);
    const a=Math.PI-act.h,S=Math.sin(a),C=Math.cos(a);
    o[i]=(X*C-Z*S)*k;o[i+1]=(y+lerp(car.y-act.y,0,level))*k;o[i+2]=(X*S+Z*C)*k;
  };
  function place(){
    const yaw=act.h-car.h,b=act.body,f=act.feet,h=act.hands;
    point(row[0],row[1],row[2],b,0);
    b[3]=row[3];b[4]=yaw+row[4]*side;b[5]=row[5]*side;b[6]=row[6];b[7]=row[7];b[8]=row[8]*side;
    for(const n of [0,1]){
      const m=side>0?n:1-n,i=9+n*5,j=19+n*4;
      point(row[i],row[i+1],row[i+2],f,m*5);
      f[m*5+3]=row[i+3];f[m*5+4]=yaw+row[i+4]*side;
      point(row[j],row[j+1],row[j+2],h,m*4);
      h[m*4+3]=Math.min(1,Math.max(0,row[j+3]));
    }
  }
  function end(){leaf?.close();leaf=null;if(avatar.act===act)avatar.act=null}
  return {begin,pose,end,act,get stand(){return stand}};
}

// avatar: the player from foot-avatar.js. ground(x,z): height to stand on.
// clear(x,z): free for a pedestrian. spawn(id): another walker, already in
// the scene, for the driver of a car that was in traffic.
export function boarding({avatar,ground,clear=()=>true,calm=false,spawn}){
  const doors=carDoors(),mine=passage(avatar,doors,ground);
  let run=null,other=null;
  function start(leaving,car,side,done,{place,mesh}={}){
    skip();
    if(calm){done?.();return false}
    const seconds=leaving?stepOutTime:boardTime;
    mine.begin(car,side,leaving,place,mesh);
    run={t:0,seconds,done};
    mine.pose(0,seconds);
    return true;
  }
  function finish(){
    const {done}=run;
    run=null;mine.end();done?.();
  }
  // Jump to the end at once. Calls done.
  function skip(){if(run)finish()}

  // The driver of a car in traffic gets out on the other side, waits at
  // the kerb and walks off. Nobody is pulled out or upset.
  function stepOut(car,side,{mesh,along=.9}={}){
    sendOff();
    if(!spawn||calm)return;
    const list=residents.filter(r=>r.drives&&r.id!==avatar.id);
    const who=list[Math.abs(Math.round(car.x*7+car.z*13))%list.length],walker=spawn(who.id);
    if(!walker)return;
    const pass=passage(walker,doors,ground);
    // The car may drive away meanwhile. They use where it stood.
    const spot={x:car.x,y:car.y,z:car.z,h:car.h,halfWidth:car.halfWidth,halfLength:car.halfLength};
    pass.begin(spot,side,true,null,mesh);
    other={walker,pass,t:0,x:pass.stand.x,z:pass.stand.z,h:pass.stand.h,v:0,away:spot.h+(side<0?-1:1)*along,side,far:0,turn:0};
    pass.pose(0,calmTime);walker.update(0,0,0,0,0,0,1);
  }
  function sendOff(){
    if(!other)return;
    other.pass.end();other.walker.root.removeFromParent();other.walker.dispose();other=null;
  }
  function stroll(dt,view){
    const o=other,{walker,pass}=o;
    // Wait briefly for the clothes of someone not yet on screen.
    if(!o.t&&!o.ready&&(o.ready=!!walker.loaded||(o.held=(o.held??0)+dt)>.6)===false){
      walker.root.visible=false;return;
    }
    walker.root.visible=true;
    o.t+=dt;
    if(o.t<calmTime){
      pass.pose(o.t/calmTime,calmTime);
      walker.update(0,0,0,0,0,dt,1);
      return;
    }
    if(walker.act)pass.end();
    const wait=o.t-calmTime;
    // A look back at the car, then off along the pavement.
    walker.gaze=.75*(o.side<0?-1:1)*ease(wait/.35)*(1-ease((wait-.75)/.5));
    let step=0;
    if(wait>.95){
      o.v+=(1.22-o.v)*(1-Math.exp(-dt*3));
      let aim=o.away;
      if(!clear(o.x+Math.sin(aim)*.8,o.z-Math.cos(aim)*.8)){
        o.turn||=clear(o.x+Math.sin(aim+.9),o.z-Math.cos(aim+.9))?1:-1;
        o.away+=o.turn*dt*2.2;aim=o.away;
        o.v*=Math.exp(-dt*5);
      }else o.turn=0;
      o.h+=Math.atan2(Math.sin(aim-o.h),Math.cos(aim-o.h))*(1-Math.exp(-dt*3.5));
      step=o.v*dt;
      const x=o.x+Math.sin(o.h)*step,z=o.z-Math.cos(o.h)*step;
      if(clear(x,z)){o.x=x;o.z=z;o.far+=step}else step=0;
    }
    walker.update(o.x,ground?.(o.x,o.z)??0,o.z,o.h,step,dt,1);
    const d=view?Math.hypot(o.x-view.x,o.z-view.z):0;
    if(wait>45||d>45||o.far>12&&d>28)sendOff();
  }
  function update(dt,view){
    if(run){
      run.t+=dt;
      if(run.t>=run.seconds)finish();
      else mine.pose(run.t/run.seconds,run.seconds);
    }
    if(other)stroll(dt,view);
  }
  return {
    // car {x,y,z,h,halfWidth,halfLength}. side -1 the driver's left door,
    // +1 the right. place is where the walker stands {x,y,z,h}: the start
    // when getting in, the end when getting out. mesh is the car on screen.
    enter:(car,side,done,more)=>start(false,car,side,done,more),
    leave:(car,side,done,more)=>start(true,car,side,done,more),
    stepOut,sendOff,skip,update,doors,
    get active(){return !!run},get progress(){return run?run.t/run.seconds:0},
    get driver(){return other?.walker??null}
  };
}
