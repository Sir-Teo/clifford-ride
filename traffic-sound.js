// Bike heading zero faces -Z. Traffic heading zero faces +Z.
// Keep the listener's view independent of the direction they are pedalling.
import {wallLimit} from './wall-ray.js';
import {gear} from './handling.js';

// Share the original wind texture with the traffic effects.
export function roadNoise(context,random=Math.random){
  const n=context.createBuffer(1,context.sampleRate*3,context.sampleRate);
  const data=n.getChannelData(0);
  let l=0;
  for(let i=0;i<data.length;i++){
    l=l*.6+(random()*2-1)*.4;
    data[i]=l;
  }
  return n;
}

const range=46;
const unit=x=>Math.min(1,Math.max(0,x));

function behindWall(walls,x,z,dx,dz,d){
  if(!walls || d<.1)return false;
  const u=dx/d,v=dz/d;
  // Wall boxes in app.js include a metre on either side of the segment.
  for(let i=0;i<d+1;i+=2){
    for(const w of walls.get(x+i*u,z+i*v)){
      if(wallLimit(x,z,u,v,w,d)<d)return true;
    }
  }
  return false;
}

export function passBy(vehicle,bike,look,walls){
  const dx=vehicle.x-bike.x,dz=vehicle.z-bike.z,d=Math.hypot(dx,dz);
  const speed=vehicle.v,bus=vehicle.bus,electric=bus||vehicle.green;
  const facing=bike.h-look;
  const radius=bus?3.6:1.8;
  const distance=Math.hypot(radius,d);
  const pan=.92*(dx*Math.cos(facing)+dz*Math.sin(facing))/distance;
  // Relative velocity along the line of sight. Turning the head changes
  // direction cues but must not bend the pitch of a passing vehicle.
  const vx=speed*Math.sin(vehicle.h)-bike.v*Math.sin(bike.h);
  const vz=speed*Math.cos(vehicle.h)+bike.v*Math.cos(bike.h);
  const away=(vx*dx+vz*dz)/distance;
  const doppler=343/(343+away);
  const brightness=bus?1-.48*Math.tanh(away/5):1;
  const fade=unit((range-d)/14);
  const level=fade*fade*(3-2*fade)*(bus?1.2:1)*radius/distance;
  const screen=behindWall(walls,bike.x,bike.z,dx,dz,d);
  const roll=unit(speed/10);
  const load=vehicle.braking>0?.22:speed<vehicle.sp-.15?1:.58;
  const moving=unit(speed/1.7);
  return {
    pan,level:level*(screen?.29:1),
    cutoff:screen?410:5800*brightness/(1+.05*d),
    tread:(bus?780:940)+speed*56,
    hiss:.32*roll**1.35,
    rumble:(bus?95:125)+speed*10,
    body:.17*roll+(electric?0:.032+.05*load),
    motor:electric?(bus?265:345)+speed*53:64+vehicle.k*2+speed*8,
    drive:electric?.025*moving*load*(1-.55*roll):.016*load,
    doppler
  };
}

// Each voice has its own offset into the existing mono wind buffer. Mix
// broad rolling noise with a lower body resonance and a narrow drive tone.
function voice(context,noise,i){
  const source=context.createBufferSource();
  source.buffer=noise;
  source.loop=true;
  const filter=context.createBiquadFilter();
  filter.type='lowpass';
  filter.Q.value=-3;
  const level=context.createGain(),pan=context.createStereoPanner();
  level.gain.value=0;
  filter.connect(level).connect(pan).connect(context.destination);
  function band(q){
    const b=context.createBiquadFilter(),amp=context.createGain();
    b.type='bandpass';
    b.Q.value=q;
    amp.gain.value=0;
    source.connect(b).connect(amp).connect(filter);
    return (hz,gain,t)=>{
      b.frequency.setTargetAtTime(hz,t,.045);
      amp.gain.setTargetAtTime(gain,t,.045);
    };
  }
  const tyre=band(.72),body=band(1.25);
  const drive=context.createOscillator(),motor=context.createGain();
  motor.gain.value=0;
  drive.connect(motor).connect(filter);
  drive.start();
  source.start(0,noise.duration*(.1+i*.223));
  return {
    vehicle:null,
    fade(t){
      level.gain.setTargetAtTime(0,t,.018);
      this.vehicle=null;
      this.ready=t+.09;
    },
    set(c,t,f){
      tyre(c.tread*c.doppler,c.hiss,t);
      body(c.rumble*c.doppler,c.body,t);
      if(!this.vehicle){
        drive.frequency.setValueAtTime(c.motor*c.doppler,t);
        pan.pan.setValueAtTime(c.pan,t);
        filter.frequency.setValueAtTime(c.cutoff,t);
      }else{
        drive.frequency.setTargetAtTime(c.motor*c.doppler,t,.055);
        pan.pan.setTargetAtTime(c.pan,t,.035);
        filter.frequency.setTargetAtTime(c.cutoff,t,.045);
      }
      this.vehicle=f;
      motor.gain.setTargetAtTime(c.drive,t,.06);
      source.playbackRate.setTargetAtTime(c.doppler,t,.05);
      level.gain.setTargetAtTime(c.level,t,.045);
    },
    ready:0
  };
}

// Hold on to an audible vehicle through changes in distance order. A released
// voice fades in place before another vehicle takes it over.
export function trafficSound(context,noise){
  const voices=Array.from({length:4},(_,i)=>voice(context,noise,i));
  let next=0;
  return (fleet,bike,look,walls,t=context.currentTime)=>{
    if(!bike){
      for(const v of voices)if(v.vehicle)v.fade(t);
      next=0;
      return;
    }
    if(t<next)return;
    next=t+.025;
    const near=[];
    for(const f of fleet){
      if(f.x==null || !f.r || (f.v===0 && (f.bus || f.green)))continue;
      const d=Math.hypot(f.x-bike.x,f.z-bike.z);
      if(d>=range)continue;
      const c=passBy(f,bike,look,walls);
      const prior=voices.find(v=>v.vehicle===f);
      const rank=c.level*(c.hiss+c.body+c.drive)*(prior?1.18:1);
      near.push({f,c,prior,rank});
    }
    near.sort((a,b)=>b.rank-a.rank);
    near.length=Math.min(near.length,voices.length);
    for(const v of voices)if(v.vehicle && !near.some(n=>n.prior===v))v.fade(t);
    for(const {f,c,prior} of near){
      const v=prior||voices.find(v=>!v.vehicle && t>=v.ready);
      if(!v)continue;
      v.set(c,t,f);
    }
  };
}

// A stationary listener in the chase camera hears the car at the same
// distance through a turn. Two upshifts drop the motor pitch while tyre
// noise continues to follow road speed, including when coasting.
export function driveMix({v,throttle=0,brake,slip=0,sliding,hit=0},wet,spec){
  const speed=Math.abs(v),roll=unit(speed/24),load=brake?0:Math.abs(throttle);
  const {revs}=gear(v,spec),motor=38+112*revs+10*load;
  // Tyres squeal on dry ground and hiss on wet.
  const squeal=sliding?unit(Math.abs(slip)*2.2+.25)*unit(speed/7):0,dry=1-.75*wet;
  return {pan:0,level:1+Math.min(.8,hit*.07),doppler:1,cutoff:2800+2200*squeal*dry,
    tread:810+speed*48+900*squeal*dry,hiss:(.19+.09*wet)*roll**1.2+.3*squeal,
    rumble:motor*1.6+hit*4,body:.053+.08*load+.07*roll+Math.min(.5,hit*.06),
    motor,drive:.008+.021*load+.006*roll};
}

// Two reeds a third apart, as most saloons have.
export function hornSound(context){
  const level=context.createGain();
  level.gain.value=0;level.connect(context.destination);
  const tones=[392,494].map(hz=>{
    const o=context.createOscillator(),filter=context.createBiquadFilter();
    o.type='sawtooth';o.frequency.value=hz;filter.type='lowpass';filter.frequency.value=1900;
    o.connect(filter).connect(level);o.start();return o;
  });
  let on=false;
  return press=>{
    if(press===on)return;
    on=press;level.gain.setTargetAtTime(on?.055:0,context.currentTime,.012);
    return tones;
  };
}

export function driveSound(context,noise){
  let motor,next=0;
  return (car,wet,spec)=>{
    const t=context.currentTime;
    if(!car){
      if(motor?.vehicle)motor.fade(t);
      next=0;return;
    }
    if(t<next)return;
    next=t+.025;
    motor??=voice(context,noise,1.5);
    motor.set(driveMix(car,wet,spec),t,car);
  };
}
