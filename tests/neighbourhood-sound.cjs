// Run real browser MP3 decoding and mix both listening directions and a
// return to the map. No system sound output or changes to the device volume.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    const page=await browser.newPage();
    const requests=[];
    page.on('request',r=>{if(r.url().endsWith('.mp3'))requests.push(r.url())});
    await page.route('**/listen.html',r=>r.fulfill({body:'<!doctype html>',contentType:'text/html'}));
    await page.goto(new URL('listen.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const result=await page.evaluate(async()=>{
      const {neighbourhoodSound}=await import('./neighbourhood-sound.js');
      const rate=44100,ac=new OfflineAudioContext(2,rate*10,rate);
      const lake={b:[2,76,-50,50],o:[[2,-50],[2,50],[76,50],[76,-50]],h:[]};
      const source=ac.createBufferSource.bind(ac),loaded=[];
      ac.createBufferSource=()=>{
        const s=source();
        loaded.push(s);
        return s;
      };
      const scene=neighbourhoodSound(ac,{get:()=>[]},[lake]);
      if(loaded.length)throw Error('Audio loaded before input');
      const bike={x:0,z:0,h:Math.PI,v:0};
      scene(bike,0,1,0);
      for(let n=0;n<150&&loaded.length<3;n++)await new Promise(r=>setTimeout(r,30));
      const flip=ac.suspend(3),map=ac.suspend(6),done=ac.startRendering();
      await flip;
      scene(bike,Math.PI,1,0);
      await ac.resume();
      await map;
      scene(null,0,1,0);
      await ac.resume();
      const output=await done;
      function rms(i,t){
        const data=output.getChannelData(i);
        let e=0;
        for(let j=t*rate;j<(t+2)*rate;j++)e+=data[j]*data[j];
        return Math.sqrt(e/(2*rate));
      }
      return {clips:loaded.map(s=>[s.loop,s.buffer.duration]),left:[rms(0,1),rms(1,1)],
        right:[rms(0,4),rms(1,4)],quiet:[rms(0,8),rms(1,8)]};
    });
    console.log(result);
    assert.equal(requests.length,3);
    assert.equal(new Set(requests).size,3);
    assert.equal(result.clips.length,3);
    result.clips.sort((a,b)=>a[1]-b[1]).forEach(([loop,seconds],i)=>{
      assert.ok(loop&&Math.abs(seconds-[15,22,27][i])<.08);
    });
    assert.ok(result.left[0]>result.left[1]*1.4&&result.right[1]>result.right[0]*1.4);
    assert.ok(result.quiet.every(v=>v<.000001));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
