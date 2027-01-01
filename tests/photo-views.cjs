// CHROMIUM_PATH=/usr/bin/chromium node tests/photo-views.cjs '#lakeview' '#tortoise'
// Open each view link, draw it and land beside it. RIDE_PROOF saves the frames
// for tools/street-gallery.mjs. Without arguments it opens all of them.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const nightFrame=require('./night-frame.cjs');
const {writeFileSync}=require('node:fs');
const {join}=require('node:path');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const quality=process.env.RIDE_QUALITY||'compact';
  try{
    const {photoNames,gardenNames,landmarkViews}=await import('../photo-views.js');
    const portrait={...photoNames,...gardenNames},all=Object.keys({...portrait,...landmarkViews});
    for(const hash of process.argv.length>2?process.argv.slice(2):all){
      const page=await browser.newPage({viewport:portrait[hash]?{width:600,height:800}:{width:1024,height:600},reducedMotion:'reduce'});
      const errors=[],label=hash.slice(1);
      page.on('pageerror',e=>errors.push(e.message));
      await page.addInitScript(()=>{
        const raf=window.requestAnimationFrame;
        window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
      });
      const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
      url.searchParams.set('quality',quality);url.hash=hash;
      await page.goto(url.href);
      await page.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:180000});
      const frame=()=>page.evaluate(save=>{
        for(let i=0;i<5;i++)ride.tick(.05);
        ride.render();
        const {R,cam}=ride;
        return {mode:ride.mode,eye:cam.position.toArray(),tri:R.info.render.triangles,error:R.getContext().getError(),
          frame:save?R.domElement.toDataURL().split(',')[1]:null};
      },!!process.env.RIDE_PROOF);
      const shot=await frame();
      assert.equal(shot.mode,'air',hash);
      assert.ok(!shot.error&&shot.tri>5000&&shot.eye.every(Number.isFinite),hash);
      if(shot.frame)writeFileSync(join(process.env.RIDE_PROOF,quality+'-'+label+'.png'),Buffer.from(shot.frame,'base64'));
      await nightFrame(page,quality,label);
      await page.click('#bLand');
      assert.equal((await frame()).mode,'ride',hash);
      assert.deepEqual(errors,[]);
      console.log(quality,hash,'passed');
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
