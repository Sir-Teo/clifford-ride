// Test the room tour and the three ground-floor gallery starts.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
(async()=>{
  const phone=!!process.env.WEBKIT;
  const browser=await (phone?webkit:chromium).launch(phone?{}:{executablePath:process.env.CHROMIUM_PATH});
  try{
    const width=phone?390:1024,height=phone?844:660;
    const p=await browser.newPage({viewport:{width,height},isMobile:phone,hasTouch:true,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(90000);
    await p.addInitScript(()=>{
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
    });
    const {lobby,atriumStops}=await import('../campus-map-start.js');
    const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
    url.searchParams.set('quality','explore');
    for(const r of [lobby,...atriumStops]){
      url.hash='explore/'+(r.x-10)+'/'+r.z+'/8';
      await p.goto(url.href);
      await p.waitForSelector('#load',{state:'detached'});
      if(r===lobby){
        await p.fill('#mapSearch',r.start);
        await p.keyboard.press('Enter');
      }else await p.touchscreen.tap(width/2+80,height/2);
      console.log(r.id,await p.textContent('#locName'));
      await p.waitForFunction(name=>document.querySelector('#locName').textContent.includes(name),r.en);
      await p.tap('#mapCycle');
      await p.waitForSelector('#bikeAim');
      const [,u,v]=new URL(p.url()).hash.split('/');
      assert.ok(Math.hypot(u-r.x,v-r.z)<.01,r.id);
      await p.tap('#rideHere');
      await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'));
      const hash=new URL(p.url()).hash;
      const [x,z,h,inside,gl]=await p.evaluate(()=>{
        for(let i=0;i<16;i++)ride.tick(.05);
        ride.render();
        return [ride.player.x,ride.player.z,ride.player.h,ride.interior,ride.R.getContext().getError()];
      });
      console.log(r.id,hash,x,z,h,inside,gl);
      assert.equal(hash,r.start);
      assert.equal(inside,'well');
      assert.ok(Math.hypot(x-r.x,z-r.z)<.01&&Math.cos(h-r.h)>.9999);
      assert.equal(gl,0);
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
