// A soft road wash, fine spray and scattered drops on foliage. Keep the
// textures on separate clocks and mix them in the existing audio context.
function* rainBuffers(context){
  const rate=16000;
  let seed=71453;
  const random=()=>.5+(seed=Math.imul(seed,1664525)+1013904223|0)/4294967296;

  // Warm the filters with the end of the noise loop so the seam is quiet.
  const wash=context.createBuffer(2,37889,rate);
  function fill(data,noiseSeed){
    for(let i=0;i<data.length;i++){
      noiseSeed=(Math.imul(noiseSeed,1664525)+1013904223)|0;
      data[i]=noiseSeed/2147483648;
    }
    let soft=0,low=0;
    for(let i=-256;i<data.length;i++){
      const n=data[i<0?data.length+i:i];
      soft+=.36*(n-soft);
      low+=.045*(soft-low);
      if(i>=0)data[i]=soft-low;
    }
  }
  // Keep part of the diffuse sound in the centre on headphones.
  const a=wash.getChannelData(0),b=wash.getChannelData(1);
  fill(a,78957);
  yield;
  fill(b,526683);
  yield;
  for(let i=0;i<a.length;i++){
    const x=a[i],y=b[i];
    a[i]=.9*x+.35*y;
    b[i]=.9*y+.35*x;
  }

  // Each impact has its own stereo position, surface resonance and decay.
  // Wrap the tail into the start of the loop. No per-drop audio nodes.
  function impacts(length,leaf){
    const buffer=context.createBuffer(2,length,rate);
    const left=buffer.getChannelData(0),right=buffer.getChannelData(1);
    const count=Math.round(length/rate*(leaf?22:240));
    // Build a small pool of different strikes, then scatter them.
    const taps=Array.from({length:24},()=>{
      const decay=leaf?48+random()*88:14+random()*26;
      const damp=Math.exp(-1/decay);
      const freq=leaf?510+random()*1650:1900+random()*2600;
      const pole=2*Math.cos(2*Math.PI*freq/rate);
      const q=leaf?.8:.63;
      const tap=new Float32Array(Math.ceil(decay*5));
      let a=0,b=0,level=1;
      for(let j=0;j<tap.length;j++){
        // Excite a short, broad resonance with a burst of filtered noise.
        const s=(2*random()-1)*(1-q)+q*(pole*a-q*b);
        b=a;a=s;
        tap[j]=s*level*Math.min(1,j/6);
        level*=damp;
      }
      return tap;
    });
    for(let k=0;k<count;k++){
      const tap=taps[k%taps.length];
      const level=.07+.28*random()**2,pan=.08+.84*random();
      const l=Math.sqrt(1-pan)*level,r=Math.sqrt(pan)*level;
      let i=Math.floor(random()*length);
      for(let j=0;j<tap.length;j++){
        if(i===length)i=0;
        left[i]+=tap[j]*l;
        right[i]+=tap[j]*r;
        i++;
      }
    }
    return buffer;
  }
  yield;
  const spray=impacts(65537,false);
  yield;
  return [wash,spray,impacts(113083,true)];
}

export function rainSound(context,destination=context.destination){
  const build=rainBuffers(context);
  let buffers,voices,next=0,lastRain,lastMotion;
  function play(buffer){
    const source=context.createBufferSource(),level=context.createGain();
    source.buffer=buffer;
    source.loop=true;
    level.gain.value=0;
    source.connect(level).connect(destination);
    source.start(0,context.currentTime%buffer.duration);
    return {source,gain:level.gain};
  }
  function update(intensity,speed=0){
    const rain=Math.min(1,Math.max(0,intensity)),t=context.currentTime;
    if(!rain){
      if(voices){
        for(const v of voices){
          v.gain.setTargetAtTime(0,t,.05);
          v.source.stop(t+.5);
        }
        voices=null;
      }
      return;
    }
    const motion=Math.min(1,Math.abs(speed)/9);
    // Spread the initial build over the opening frames of the first
    // shower. Reuse the completed buffers after the map or a dry spell.
    if(!buffers){
      const step=build.next();
      if(!step.done)return;
      buffers=step.value;
    }
    if(voices&&(t<next||(rain===lastRain&&motion===lastMotion)))return;
    lastRain=rain;
    lastMotion=motion;
    voices??=buffers.map(play);
    next=t+.05;
    const [road,spray,leaves]=voices;
    // Light showers leave the separate drops exposed. Rolling tyres add
    // finer spray, while the canopy patter keeps its own pace.
    road.gain.setTargetAtTime(.015*rain,t,.13);
    spray.gain.setTargetAtTime((.102+.105*motion)*rain,t,.1);
    spray.source.playbackRate.setTargetAtTime(.89+.15*motion+.1*rain,t,.16);
    leaves.gain.setTargetAtTime(.103*Math.sqrt(rain),t,.13);
  }
  return {update};
}
