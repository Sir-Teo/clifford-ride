// How a car moves. Two axles with tyres that can slip, a body that leans,
// and contact that scrapes along a wall. Metres east/south, heading
// clockwise from north, speeds in m/s, as in player-drive.js.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const toward=(x,y,d)=>x+clamp(y-x,-d,d);
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
const G=9.81;

// power is acceleration at low speed, top the speed where drag wins. grip
// is in g, tail the share of it the rear axle keeps. lean scales the body.
const base={power:6.4,top:39,reverse:9,stop:11.5,grip:1.12,tail:.96,lock:.56,quick:3.6,lean:1,mass:1400};
export const classes={
  saloon:base,
  hatch:{...base,power:6.8,top:37,grip:1.14,quick:4,lean:.9,mass:1150},
  sport:{...base,power:9.4,top:51,stop:14,grip:1.34,tail:.93,quick:4.4,lean:.55,mass:1350},
  suv:{...base,power:5.9,top:37,stop:10.4,grip:1,tail:.98,quick:3,lean:1.55,mass:2000},
  van:{...base,power:4.6,top:31,stop:9.4,grip:.92,tail:1,quick:2.6,lean:1.8,mass:2100},
  truck:{...base,power:3.8,top:26,stop:8.2,grip:.84,tail:1.02,lock:.5,quick:2.1,lean:1.5,mass:4200},
  bus:{...base,power:2.9,top:23,stop:7.4,grip:.8,tail:1.04,lock:.6,quick:1.8,lean:1.2,mass:11000},
  scooter:{...base,power:5.6,top:24,stop:8.5,grip:1.05,tail:1,lock:.5,quick:5,lean:-3.2,mass:190}
};

// The eight bodies in models/cars.json, in order.
export const fleet=[
  {class:'saloon',en:'Saloon',zh:'轿车'},{class:'suv',en:'SUV',zh:'城市越野车'},
  {class:'hatch',en:'Hatchback',zh:'两厢车'},{class:'van',en:'People carrier',zh:'商务车'},
  {class:'hatch',en:'City car',zh:'小车'},{class:'saloon',en:'Electric saloon',zh:'电动轿车'},
  {class:'suv',en:'Off-roader',zh:'越野车'},{class:'sport',en:'Electric crossover',zh:'电动跨界车'}
];

export function settle(car){
  car.vx=car.vz=car.spin=car.v=car.slip=car.scrape=car.hit=0;
  car.roll=car.rollV=car.dive=car.diveV=0;
  car.steer=car.throttle=0;car.brake=car.sliding=false;
  return car;
}
// A car taken while it is moving keeps going the way it was pointed.
export function launch(car,v=0){
  settle(car);
  car.v=v;car.vx=v*Math.sin(car.h);car.vz=-v*Math.cos(car.h);
  return car;
}

// Force from sideways slip, in g. It peaks near eight degrees and then
// falls a little, so a slide is a place you can stay and steer from.
export function tyre(slip,grip){
  const a=Math.abs(slip)/.14,f=a<1?a*(1.5-.5*a*a):1-.16*Math.min(1,(a-1)/4);
  return -Math.sign(slip)*grip*f;
}

// Which way is out? Sum the clear directions around a blocked body.
export function wallNormal(clear,x,z,h,reach=.34){
  let nx=0,nz=0;
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a);
    if(clear(x+reach*c,z+reach*s,h)){nx+=c;nz+=s}
  }
  const l=Math.hypot(nx,nz);
  return l>.2?[nx/l,nz/l]:null;
}

const STEP=1/120;
// input: gas -1..1, steer -1..1, brake 0/1, handbrake 0/1, wet 0..1, rough 0..1
// clear(x,z,h) says whether the whole body fits. Returns distance covered.
export function drive(car,dt,input,clear,spec=base,front=1.35,rear=1.35){
  const gas=clamp(input.gas||0,-1,1),hand=!!input.handbrake;
  const wet=input.wet||0,rough=input.rough||0;
  const grip=spec.grip*(1-.26*wet)*(1-.3*rough),span=front+rear;
  const steps=clamp(Math.ceil(dt/STEP-1e-6),1,24),t=Math.min(dt,.2)/steps;
  let travel=0;
  car.throttle=gas;car.hit=0;car.scrape=Math.max(0,(car.scrape||0)-dt*4);
  for(let i=0;i<steps;i++){
    const s=Math.sin(car.h),c=Math.cos(car.h);
    let u=car.vx*s-car.vz*c,w=car.vx*c+car.vz*s;
    const speed=Math.hypot(u,w);
    // Full lock for parking. At speed the rack stops near the tyres' peak,
    // plus the current slide, so countersteering is always available.
    const drift=speed>2?Math.atan2(w,Math.abs(u)):0;
    const room=hand?Math.min(spec.lock,.34):
      Math.min(spec.lock,Math.atan(span*grip*Math.min(1,spec.tail)*G*.84/(speed*speed+4))+.035);
    const want=clamp((input.steer||0)*room+(u>4&&Math.abs(drift)>.11?clamp((drift-Math.sign(drift)*.11)*.85,-.42,.42):0),-spec.lock,spec.lock);
    car.steer=toward(car.steer,want,spec.quick*t*(input.steer?1:1.35)*.5);
    const forward=u>.4,backward=u<-.4;
    const stopping=input.brake||gas<0&&forward||gas>0&&backward;
    car.brake=!!stopping;
    let ax=0;
    if(stopping)ax=-Math.sign(u)*Math.min(spec.stop*(grip/spec.grip)*(input.brake?1:Math.abs(gas)),Math.abs(u)/t);
    else if(gas>0)ax=gas*Math.min(spec.power,spec.power*13/Math.max(13,u))*(1-(Math.max(0,u)/spec.top)**2);
    else if(gas<0)ax=gas*spec.power*.62*(1-Math.min(1,(u/spec.reverse)**2));
    else ax=-Math.sign(u)*Math.min(.55+.0016*u*u+.9*rough,Math.abs(u)/t);
    if(hand)ax-=Math.sign(u)*Math.min(3.4,Math.abs(u)/t);
    if(rough&&speed>11)ax-=Math.sign(u)*rough*(speed-11)*.5;
    let ay,spin;
    const slow=clamp((speed-2.2)/3.4,0,1);
    // Walking pace: wheels simply roll where they point.
    const roll=u*Math.tan(car.steer)/span;
    if(slow>0){
      const U=Math.max(1.5,Math.abs(u)),dir=Math.sign(u)||1;
      const af=Math.atan2(w+front*car.spin,U)-car.steer*dir;
      const ar=Math.atan2(w-rear*car.spin,U);
      // Hard throttle or brake uses up part of what the driven tyres hold.
      const used=Math.min(.8,Math.abs(ax)/(grip*G));
      const back=grip*spec.tail*(hand?.34:1-.16*used*(gas>0&&!stopping?1:.4));
      const load=clamp(ax/G*.19,-.16,.16);
      const Ff=tyre(af,grip)*(rear/span-load),Fr=tyre(ar,back)*(front/span+load);
      ay=(Ff*Math.cos(car.steer)+Fr)*G;
      const inertia=front*rear*1.08;
      let spinRate=(front*Ff-rear*Fr)*G/inertia;
      // A gentle hand on the tail. Past forty degrees it resists a spin.
      const over=Math.abs(drift)-.7;
      if(over>0&&u>0)spinRate-=car.spin*Math.min(6,over*14);
      spinRate-=car.spin*(hand?.2:.35+.02*Math.abs(u));
      spin=car.spin+spinRate*t;
      // Velocity is kept in world axes, so turning the body adds no terms.
      w+=ay*t;u+=ax*t;
    }else{
      spin=roll;ay=u*roll;u+=ax*t;
    }
    // Blend, so pulling away and stopping never snap between the two.
    const settleTo=rear*roll*(1-slow);
    w=slow<1?w*slow+settleTo*(1-slow):w;
    car.spin=slow<1?spin*slow+roll*(1-slow):spin;
    if(Math.abs(u)<.03&&!gas){u=0;w=0;car.spin=0}
    car.vx=u*s+w*c;car.vz=-u*c+w*s;
    const h=car.h+car.spin*t,x=car.x+car.vx*t,z=car.z+car.vz*t;
    if(speed||u)if(clear(x,z,h)){
      travel+=Math.hypot(car.vx,car.vz)*t*(u<0?-1:1);
      car.x=x;car.z=z;car.h=h;
    }else{
      const n=wallNormal(clear,x,z,h)||wallNormal(clear,car.x,car.z,car.h,.5);
      const into=n?car.vx*n[0]+car.vz*n[1]:-speed;
      const hit=Math.max(0,-into);
      car.hit=Math.max(car.hit,hit);car.scrape=1;
      if(!n){car.vx=car.vz=car.spin=0;continue}
      // Take out the part going into the wall, keep most of the rest.
      const keep=Math.max(0,1-.03*hit);
      const px=car.vx-into*n[0]*1.12,pz=car.vz-into*n[1]*1.12;
      car.vx=px*keep;car.vz=pz*keep;
      // Turn the nose along the wall.
      const along=turn(Math.atan2(car.vx,-car.vz)-car.h-(u<0?Math.PI:0));
      car.spin=Math.hypot(car.vx,car.vz)>.6?clamp(along*3.5,-1.4,1.4):0;
      const X=car.x+car.vx*t,Z=car.z+car.vz*t,H=car.h+car.spin*t;
      for(const [a,b,g] of [[X,Z,H],[X,Z,car.h],[car.x+n[0]*.012,car.z+n[1]*.012,H],[car.x+n[0]*.012,car.z+n[1]*.012,car.h]]){
        if(!clear(a,b,g))continue;
        travel+=Math.hypot(a-car.x,b-car.z)*(u<0?-1:1);
        car.x=a;car.z=b;car.h=g;
        break;
      }
    }
    // The body follows on its springs: nose down on the brakes, out in turns.
    car.diveV+=((ax*.0042*Math.abs(spec.lean)-car.dive)*95-car.diveV*13)*t;car.dive+=car.diveV*t;
    car.rollV+=((clamp(ay,-14,14)*-.0062*spec.lean-car.roll)*80-car.rollV*11)*t;car.roll+=car.rollV*t;
  }
  const s=Math.sin(car.h),c=Math.cos(car.h),u=car.vx*s-car.vz*c,w=car.vx*c+car.vz*s;
  car.v=Math.abs(u)<1e-3?0:u;
  car.slip=Math.hypot(u,w)>3?Math.atan2(w,Math.abs(u)):0;
  car.sliding=Math.abs(car.slip)>.16||hand&&Math.abs(u)>4;
  return travel;
}

// Which gear, and how hard the engine is turning in it, 0 to 1.
export function gear(v,spec=base){
  if(v<-.3)return {gear:-1,revs:clamp(-v/spec.reverse,.12,1)};
  const edges=[0,.19,.34,.52,.73,1.02],r=Math.max(0,v)/spec.top;
  let n=1;
  while(n<5&&r>edges[n])n++;
  return {gear:n,revs:clamp(.16+.84*(r-edges[n-1]*.62)/(edges[n]-edges[n-1]*.62),.12,1)};
}
