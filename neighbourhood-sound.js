// Quiet surroundings beneath the existing tyres, rain and passing vehicles.
// The same placed trees and water polygons that render the world drive the mix.
import {fetchAsset} from './loading.js';
import {seg} from './navigation.js';

const unit=n=>Math.max(0,Math.min(1,n));
const emptyThings=[],seenTrunks=new Set();
function shore(x,z,waters){
  let distance=31,dx=0,dz=0;
  for(const {b:[west,east,north,south],o,h} of waters){
    if(x<west-31||x>east+31||z<north-31||z>south+31)continue;
    for(let r=-1;r<h.length;r++){
      const p=r<0?o:h[r];
      for(let i=0,j=p.length-1;i<p.length;j=i++){
        const a=p[j],b=p[i],vx=b[0]-a[0],vz=b[1]-a[1],len2=vx*vx+vz*vz;
        const t=len2>0?unit(((x-a[0])*vx+(z-a[1])*vz)/len2):0;
        const u=a[0]+vx*t,v=a[1]+vz*t,d=Math.hypot(x-u,z-v);
        if(d<distance){distance=d;dx=u-x;dz=v-z}
      }
    }
  }
  return {distance,dx,dz};
}

// The 8 m collision hash repeats some trunks in adjacent cells.
// Count each one once, with a taper to avoid steps between tree rows.
function shelter(x,z,things){
  seenTrunks.clear();
  let shade=0;
  for(let i=-16;i<=16;i+=8)for(let j=-16;j<=16;j+=8){
    for(const t of things.get(x+i,z+j,emptyThings)){
      if(t.k>1||seenTrunks.has(t))continue;
      seenTrunks.add(t);
      const d=Math.hypot(t.x-x,t.z-z);
      shade+=unit((17-d)/12)*(t.k===1?.55:1);
    }
  }
  return unit(shade/7.5);
}

export function surroundings(bike,look,time,rain,things,waters){
  if(!bike)return [0,0,0,0];
  const {x,z,h,v}=bike;
  const canopy=shelter(x,z,things);
  const cover=(.12+.88*canopy)*(1-.84*rain)*(1-.39*unit(Math.abs(v)/10));
  const birds=cover*[.175,.054,0][time],insects=cover*[0,.076,.098][time];
  const {distance,dx,dz}=shore(x,z,waters);
  const wet=.142*unit((31-distance)/24)**2*(1-.6*rain);
  const pan=.83*(dx*Math.cos(h-look)+dz*Math.sin(h-look))/Math.max(2,distance);
  return [birds,insects,wet*Math.sqrt(.5-.5*pan),wet*Math.sqrt(.5+.5*pan)];
}

// Load only audible layers, after input has unlocked the audio context.
// Fetch errors leave the existing generated road and rain effects intact.
export function neighbourhoodSound(ac,things,waters,output=ac.destination){
  const layers=['morning','dusk','bank'];
  const active=new Set(),gains=[];
  let next=0,mix;
  async function start(i){
    const bytes=await fetchAsset('./media/ride-'+layers[i]+'.mp3',r=>r.arrayBuffer());
    if(ac.state==='closed')return;
    const data=await ac.decodeAudioData(bytes);
    if(ac.state==='closed')return;
    const source=ac.createBufferSource();
    source.buffer=data;
    source.loop=true;
    const connect=j=>{
      const g=ac.createGain();
      g.gain.setValueAtTime(0,ac.currentTime);
      g.gain.setTargetAtTime(mix[j],ac.currentTime,.45);
      source.connect(g);
      gains[j]=g.gain;
      return g;
    };
    if(i<2)connect(i).connect(output);
    else{
      const stereo=ac.createChannelMerger(2);
      connect(2).connect(stereo,0,0);
      connect(3).connect(stereo,0,1);
      stereo.connect(output);
    }
    source.start();
  }
  return (bike,look,time,rain)=>{
    const t=ac.currentTime;
    if(t<next)return;
    next=t+.1;
    mix=surroundings(bike,look,time,rain,things,waters);
    for(let j=0;j<mix.length;j++){
      const i=Math.min(j,2);
      if(mix[j]>.0005&&!active.has(i)){
        active.add(i);
        start(i).catch(()=>{});
      }
      gains[j]?.setTargetAtTime(mix[j],t,bike?(i===2?.17:.68):.19);
    }
  };
}
