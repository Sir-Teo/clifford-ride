// Tap either flight on the packed map, then approach from the pavement in 3D.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const phone=!!process.env.WEBKIT;
(async()=>{
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
  url.searchParams.set('quality','explore');
  const browser=await (phone?webkit:chromium).launch(phone?{}:{executablePath:process.env.CHROMIUM_PATH});
  try{
    const width=phone?390:1024,height=phone?844:660;
    const p=await browser.newPage({viewport:{width,height},isMobile:phone,hasTouch:true,reducedMotion:'reduce'});
    p.setDefaultTimeout(90000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn);
    });
    const {rideStart}=await import('../ride-starts.js');
    const start=rideStart('#hongfubridge');
    url.hash='explore/351/-584/10';
    await p.goto(url.href);
    await p.waitForSelector('#load',{state:'detached'});
    await p.touchscreen.tap(width/2+70,height/2+(phone?12:-8));
    await p.tap('#mapCycle');
    await p.waitForSelector('#bikeAim');
    const [,X,Z]=new URL(p.url()).hash.split('/');
    assert.ok(Math.hypot(X-start.x,Z-start.z)<.01,[X,Z]);
    await p.tap('#rideHere');
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'));
    const trip=await p.evaluate(()=>{
      const {player:b,key,tick,render,R}=ride;
      const {x,z,y}=b;
      const points=[[351.4,-582.76],[361.05,-582.76],[361.05,-584.76],[353,-584.76],[353,-603]];
      let high=0;
      key.w=1;
      for(const [u,v] of [...points,...points.slice(0,-1).reverse(),[x,z]]){
        for(let i=0;i<400;i++){
          const d=Math.hypot(u-b.x,v-b.z);
          if(d<.012)break;
          if(i===399)throw Error('Stopped at '+[b.x,b.z]+' toward '+[u,v]);
          b.h=Math.atan2(u-b.x,b.z-v);
          tick(Math.min(.05,d/5.4));
        }
        high=Math.max(high,b.y-y);
      }
      key.w=0;render();
      return {x,z,high,drop:b.y-y,gl:R.getContext().getError()};
    });
    console.log(trip);
    assert.ok(Math.hypot(trip.x-start.x,trip.z-start.z)<.01);
    assert.ok(trip.high>5&&Math.abs(trip.drop)<.04);
    assert.equal(trip.gl,0);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
