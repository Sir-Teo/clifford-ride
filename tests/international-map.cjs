// Start from a classroom tap, a bilingual search and a moving 2D walker.
// Check the same four ground-floor aisles as the 3D Open Day directory.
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
    const {groundRooms}=await import('../international-ground.js');
    const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
    url.searchParams.set('quality','explore');
    for(const r of groundRooms){
      url.hash='explore/'+(r.x-10)+'/-338/8';
      await p.goto(url.href);
      await p.waitForSelector('#load',{state:'detached'});
      if(r.id==='105'){
        await p.fill('#mapSearch',phone?'国际楼105':'Clifford School 105');
        await p.keyboard.press('Enter');
      }else await p.touchscreen.tap(width/2+80,height/2);
      await p.waitForFunction(name=>document.querySelector('#locName').textContent===name,r.en);
      await p.tap('#exploreLang');
      assert.equal(await p.textContent('#locName'),r.zh);
      await p.tap('#exploreLang');
      await p.tap('#mapCycle');
      await p.waitForSelector('#bikeAim');
      const [,u,v]=new URL(p.url()).hash.split('/');
      assert.ok(Math.hypot(u-r.x,v-r.z)<.01,r.id);
      const moving=r.id==='106';
      if(moving){
        await p.keyboard.down('ArrowLeft');
        await p.waitForFunction(()=>document.querySelector('#locDetail').textContent.includes('m/s'));
        await p.waitForTimeout(300);
        await p.keyboard.up('ArrowLeft');
      }
      await p.tap('#rideHere');
      await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'));
      const hash=new URL(p.url()).hash;
      const [,X,Z]=hash.split('/');
      const [x,z,h,gl]=await p.evaluate(()=>{
        for(let i=0;i<16;i++)ride.tick(.05);
        ride.render();
        return [ride.player.x,ride.player.z,ride.player.h,ride.R.getContext().getError()];
      });
      console.log(r.id,hash,x,z,h,gl);
      if(moving)assert.ok(hash.startsWith('#bike/')&&x<r.x-.1&&Math.hypot(x-X,z-Z)<.01);
      else{
        assert.equal(hash,r.start);
        assert.ok(Math.hypot(x-r.x,z-r.z)<.01&&Math.cos(h-r.h)>.9999);
      }
      assert.equal(gl,0);
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
