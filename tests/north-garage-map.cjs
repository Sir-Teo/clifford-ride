// Verify both the photo button and the street map reach the same curb.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
(async()=>{
  const {rideStart}=await import('../ride-starts.js');
  const target=rideStart('#northgarage');
  const phone=!!process.env.WEBKIT;
  const b=await (phone?webkit:chromium).launch(phone?{}:{executablePath:process.env.CHROMIUM_PATH});
  try{
    const p=await b.newPage({viewport:phone?{width:390,height:844}:{width:1024,height:660},
      isMobile:phone,hasTouch:true,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(120000);
    await p.addInitScript(()=>{
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
    });
    const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
    for(const map of [false,true]){
      url.searchParams.set('quality',map?'explore':phone?'compact':'full');
      url.hash=map?'':'schoolgate';
      await p.goto(url.href);
      await p.waitForSelector('#load',{state:'detached'});
      if(map){
        await p.fill('#mapSearch',phone?'祈福英语实验学校 · 北入口':'Clifford School · North entrance');
        await p.keyboard.press('Enter');
        await p.tap('#mapCycle');
        await p.waitForSelector('#bikeAim');
        const [,X,Z]=new URL(p.url()).hash.split('/');
        assert.ok(Math.hypot(X-target.x,Z-target.z)<.01,[X,Z]);
        await p.tap('#rideHere');
        await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'));
      }else{
        await p.evaluate(()=>{for(let i=0;i<60;i++)ride.tick(.05);ride.render()});
        await p.tap('#gardenRide');
        assert.equal(new URL(p.url()).hash,'#northgarage');
      }
      const [x,z,h,gl]=await p.evaluate(()=>{
        for(let i=0;i<25;i++)ride.tick(.05);
        ride.render();
        const {player:b,R}=ride;
        return [b.x,b.z,b.h,R.getContext().getError()];
      });
      console.log(map?'map':'photo',x,z,h,gl);
      assert.ok(Math.hypot(x-target.x,z-target.z)<.01&&Math.cos(h-target.h)>.9999);
      assert.equal(gl,0);
      if(!map){
        await p.keyboard.press('v');
        await p.evaluate(()=>{for(let i=0;i<60;i++)ride.tick(.05);ride.render()});
        await p.tap('#bPlaces');
        await p.tap('#streetMode');
        await p.tap('[data-start="#northgarage"]');
        assert.equal(new URL(p.url()).hash,'#northgarage');
        const distance=await p.evaluate(({x,z})=>{
          for(let i=0;i<6;i++)ride.tick(.05);
          ride.render();
          return Math.hypot(ride.player.x-x,ride.player.z-z);
        },target);
        assert.ok(distance<.01);
      }
    }
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
