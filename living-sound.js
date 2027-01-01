// Two summer sounds of 番禺 that the recorded beds do not carry, made from
// noise and sine tones: cicadas in the trees by day, and toads and tree frogs
// by the water after dark. Each loop is built once, when it is first heard.
const fadeEnds=(a,rate)=>{
  const n=Math.floor(rate*.04);
  for(let i=0;i<n;i++){a[i]*=i/n;a[a.length-1-i]*=i/n}
  return a;
};
function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/2**32}
// Several males overlap. Each swells for a few seconds and dies away. The
// rasp is a tone near 5 kHz gated about 110 times a second.
export function cicadaLoop(rate=22050,seconds=7){
  const a=new Float32Array(Math.floor(rate*seconds)),next=random(77);
  const voices=[[4700,104,.1,0],[5300,118,.13,.37],[6050,97,.09,.71]].map(v=>[...v,0]);
  for(let i=0;i<a.length;i++){
    const t=i/rate;let s=0;
    for(const v of voices){
      const swell=.5-.5*Math.cos(2*Math.PI*(t/seconds*(v[2]>.1?2:1)+v[3]));
      const gate=Math.max(0,Math.sin(2*Math.PI*v[1]*t))**2;
      v[4]+=2*Math.PI*v[0]*(1+.02*(next()-.5))/rate;
      s+=Math.sin(v[4])*gate*(.25+.75*swell);
    }
    a[i]=s/3;
  }
  return fadeEnds(a,rate);
}
// Toads trill, tree frogs click two or three times and rest.
export function frogLoop(rate=16000,seconds=9){
  const a=new Float32Array(Math.floor(rate*seconds)),next=random(31);
  const note=(at,f,length,level,bend=0)=>{
    const from=Math.floor(at*rate),n=Math.floor(length*rate);
    for(let i=0;i<n&&from+i<a.length;i++){
      const u=i/n,t=i/rate,w=Math.sin(Math.PI*u)**.7*Math.exp(-2*u);
      a[from+i]+=level*w*(Math.sin(2*Math.PI*f*(1+bend*u)*t)+.35*Math.sin(4*Math.PI*f*(1+bend*u)*t));
    }
  };
  for(const [start,f,pulses,level] of [[.3,1290,34,.2],[3.6,1180,40,.26],[6.5,1340,26,.15]])
    for(let k=0;k<pulses;k++)note(start+k/15,f,.05,level*Math.min(1,k/5,(pulses-k)/3));
  for(let t=.2;t<seconds-.5;t+=.55+next()*1.1){
    const f=1750+next()*420,level=.1+next()*.14;
    for(let k=0;k<2+(next()>.5);k++)note(t+k*.13,f,.035,level,-.15);
  }
  return fadeEnds(a,rate);
}
// Gains for [cicadas, frogs] from the trees and water around the listener.
export function seasonMix({cover,water},season){
  if(!season)return [0,0];
  return [.085*season.cicadas*cover,season.frogs*(.16*water+.022*cover)];
}
export function seasonSound(ac,output=ac.destination){
  const made=[],rates=[22050,16000];
  return (gains,now)=>{
    for(let i=0;i<2;i++){
      if(!made[i]){
        if(gains[i]<.0008)continue;
        const data=(i?frogLoop:cicadaLoop)(rates[i]),buffer=ac.createBuffer(1,data.length,rates[i]);
        buffer.copyToChannel(data,0);
        const source=ac.createBufferSource(),gain=ac.createGain();
        source.buffer=buffer;source.loop=true;gain.gain.setValueAtTime(0,now);
        source.connect(gain).connect(output);source.start();made[i]=gain.gain;
      }
      made[i].setTargetAtTime(gains[i],now,1.2);
    }
  };
}
