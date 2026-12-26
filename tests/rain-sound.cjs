// Render only the rain through the browser's Web Audio implementation.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

async function test(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    const page=await browser.newPage();
    await page.route('**/rain.html',r=>r.fulfill({body:'<!doctype html>',contentType:'text/html'}));
    await page.goto(new URL('rain.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const stats=await page.evaluate(async()=>{
      const {rainSound}=await import('./rain-sound.js');
      const rate=44100,ac=new OfflineAudioContext(2,rate*16,rate);
      const bus=ac.createGain();
      bus.connect(ac.destination);
      const buffers=[],sources=[];
      const buffer=ac.createBuffer.bind(ac),source=ac.createBufferSource.bind(ac);
      ac.createBuffer=(...args)=>{
        const b=buffer(...args);
        buffers.push(b);
        return b;
      };
      ac.createBufferSource=()=>{
        const s=source();
        sources.push(s);
        return s;
      };
      const rain=rainSound(ac,bus);
      rain.update(0,9);
      if(buffers.length||sources.length)throw Error('Dry start allocated rain');
      const schedule=[[1,.25,0],[3,1,0],[6,1,9],[10,0,9],[12,1,0],[14,1,0]];
      const waits=schedule.map(([t])=>ac.suspend(t));
      const output=ac.startRendering();
      for(const [i,[time,intensity,speed]] of schedule.entries()){
        await waits[i];
        if(time===14)bus.gain.value=0;
        // Simulate the opening ticks while the Web Audio clock is held.
        for(let frame=0;frame<8;frame++){
          rain.update(intensity,speed);
          if(i===0&&frame===0&&buffers.length===3)throw Error('Rain generation was not spread over ticks');
        }
        await ac.resume();
      }
      const rendered=await output;
      const left=rendered.getChannelData(0),right=rendered.getChannelData(1);
      const rms=(start,end)=>{
        let sum=0;
        for(let i=rate*start;i<rate*end;i++)sum+=left[i]**2+right[i]**2;
        return Math.sqrt(sum/(2*rate*(end-start)));
      };
      let peak=0,difference=0;
      for(let i=0;i<left.length;i++){
        peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));
        difference=Math.max(difference,Math.abs(left[i]-right[i]));
      }
      return {
        peak,difference,initial:rms(0,1),light:rms(1.5,3),steady:rms(3.5,6),
        moving:rms(6.5,10),dry:rms(11,12),again:rms(12.5,14),muted:rms(15,16),
        cycles:buffers.map(b=>b.duration),sources:sources.length,
        bytes:buffers.reduce((n,b)=>n+b.length*b.numberOfChannels*4,0)
      };
    });
    console.log(stats);
    assert.equal(stats.initial+stats.dry+stats.muted,0);
    assert(stats.light>.0003&&stats.steady>2*stats.light);
    assert(stats.moving>stats.steady*1.05&&stats.moving<.008);
    assert(Math.abs(stats.again/stats.steady-1)<.1);
    assert(stats.peak<.08&&stats.difference>.005);
    assert.equal(new Set(stats.cycles).size,3);
    assert.equal(stats.sources,6);
    assert(stats.bytes<2*1024*1024);
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1});
