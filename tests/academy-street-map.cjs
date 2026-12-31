// Search in each language on the packed map. Verify the actual 3D spawn
// remains on the selected pavement, including outside the closed gate.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
(async()=>{
  const phone=!!process.env.WEBKIT;
  const browser=await (phone?webkit:chromium).launch(phone?{}:{executablePath:process.env.CHROMIUM_PATH});
  try{
    const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1024,height:660},
      hasTouch:true,isMobile:phone,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
    });
    const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
    url.searchParams.set('quality','explore');
    for(const [en,zh,x,z,h] of [
      ['Garden zebra crossing','花园斑马线',233.19,-121.82,Math.PI/2],
      ['School Gate 2 exterior','祈福英校2号门外',325,79.516,0],
      ['Cuihu bus stop','翠湖居巴士站',411.188,243.455,0],
      ['Fuyin Road · Convenience store','福荫路 · 便利店',406.46,54.38,-Math.PI/2]
    ]){
      await p.goto(url.href);
      await p.waitForSelector('#load',{state:'detached'});
      await p.fill('#mapSearch',phone?zh:en);
      await p.keyboard.press('Enter');
      await p.tap('#mapCycle');
      await p.waitForSelector('#bikeAim');
      const [,X,Z]=new URL(p.url()).hash.split('/');
      assert.ok(Math.hypot(X-x,Z-z)<.01,en);
      await p.tap('#rideHere');
      await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:120000});
      const [a,b,heading,gl]=await p.evaluate(()=>{
        ride.tick(.05);ride.render();
        return [ride.player.x,ride.player.z,ride.player.h,ride.R.getContext().getError()];
      });
      console.log(en,a,b,heading,gl);
      assert.ok(Math.hypot(a-x,b-z)<.01&&Math.cos(h-heading)>.9999);
      assert.equal(gl,0);
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
