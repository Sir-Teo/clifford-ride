// Exercise the real Web Audio graph. Give a WAV path to save a stereo pass.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');

async function test(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    const page=await browser.newPage();
    await page.route('**/pass.html',r=>r.fulfill({body:'<!doctype html>',contentType:'text/html'}));
    await page.goto(new URL('pass.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const result=await page.evaluate(async save=>{
      const {trafficSound,roadNoise}=await import('./traffic-sound.js');
      const rate=44100;
      const rider={x:0,z:0,v:0,h:0};
      const sedan={x:-3,z:0,v:9,h:0,k:0,sp:9,r:{}};
      const bus={x:4,z:0,v:7,h:Math.PI,k:0,sp:7,bus:true,r:{}};
      async function render(length,at){
        let seed=21;
        const ac=new OfflineAudioContext(2,rate*length,rate);
        const n=roadNoise(ac,()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296));
        const tick=trafficSound(ac,n);
        for(let i=0;i<length*30;i++)at(tick,i/30);
        const buffer=await ac.startRendering();
        const channels=[buffer.getChannelData(0),buffer.getChannelData(1)];
        function rms(t,len=.3){
          return channels.map(ch=>{
            const a=ch.subarray(Math.floor(t*rate),Math.floor((t+len)*rate));
            return Math.sqrt(a.reduce((sum,x)=>sum+x*x,0)/a.length);
          });
        }
        const peak=Math.max(...channels.map(ch=>ch.reduce((p,x)=>Math.max(p,Math.abs(x)),0)));
        return {rms,peak,channels};
      }
      const pass=await render(12,(tick,t)=>{
        sedan.z=(t-3)*sedan.v;
        bus.z=(8.7-t)*bus.v;
        tick([sedan,bus],t<11.4?rider:null,0,null,t);
      });
      const car={...sedan,x:4,z:0};
      const wall=[2,-1,2,1];
      const walls={get:()=>[wall]};
      const parked=await render(4,(tick,t)=>{
        tick(t<3?[car]:[{...car,r:null}],rider,t<1?0:Math.PI,t<2?null:walls,t);
      });
      const fleet=Array.from({length:10},(_,i)=>({...car,x:1+i*.7,v:10}));
      const group=await render(3,(tick,t)=>{
        tick(t<1?fleet:t<2?fleet.slice(4):[],rider,0,null,t);
      });
      let wave='';
      if(save){
        const samples=new Int16Array(pass.channels[0].length*2);
        for(const [k,ch] of pass.channels.entries()){
          for(let i=0;i<ch.length;i++)samples[2*i+k]=Math.round(ch[i]*23000/pass.peak);
        }
        const bytes=new Uint8Array(samples.buffer);
        let s='';
        for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));
        wave=btoa(s);
      }
      return {rate,wave,car:pass.rms(2.88),bus:pass.rms(8.58),far:pass.rms(.2),map:pass.rms(11.65),
        right:parked.rms(.55),left:parked.rms(1.55),wall:parked.rms(2.55),gone:parked.rms(3.55),
        replaced:group.rms(1.4),end:group.rms(2.55),peak:pass.peak,queuePeak:group.peak};
    },!!process.argv[2]);
    const {rate,wave,...r}=result;
    console.log(r);
    assert(r.car[0]>3*r.car[1] && r.bus[1]>2*r.bus[0]);
    assert(r.car[0]>5*r.far[0]);
    assert(r.right[1]>4*r.right[0] && r.left[0]>4*r.left[1]);
    assert(r.wall[0]<.32*r.left[0] && r.wall[0]>0);
    assert(r.replaced[1]>.001);
    assert(Math.max(...r.map,...r.gone,...r.end)<.000001);
    assert(r.peak>.03 && r.peak<.5 && r.queuePeak<.65);
    if(wave){
      const pcm=Buffer.from(wave,'base64'),header=Buffer.alloc(44);
      header.write('RIFF');header.writeUInt32LE(36+pcm.length,4);header.write('WAVEfmt ',8);
      header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(2,22);
      header.writeUInt32LE(rate,24);header.writeUInt32LE(rate*4,28);
      header.writeUInt16LE(4,32);header.writeUInt16LE(16,34);
      header.write('data',36);header.writeUInt32LE(pcm.length,40);
      fs.writeFileSync(process.argv[2],Buffer.concat([header,pcm]));
    }
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1});
