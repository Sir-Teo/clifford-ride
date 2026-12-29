// School photographs in the map and 3D gallery. Both entry points must
// preserve the walking bookmark, especially above the garage.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const {mkdirSync}=require('node:fs');
const apple=!!process.env.WEBKIT,shots=process.env.SHOTS;
(async()=>{
  const browser=await (apple?webkit:chromium).launch(apple?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:apple?{width:375,height:812}:{width:1080,height:782},
      hasTouch:apple,reducedMotion:'reduce'});
    const errors=[];
    p.setDefaultTimeout(90000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error'&&/shader|WebGL|THREE/.test(m.text()))errors.push(m.text().slice(0,190))});
    await p.addInitScript(()=>{
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
    });
    const draw=async id=>{
      await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'));
      const info=await p.evaluate(()=>{
        for(let i=0;i<28;i++)ride.tick(.05);
        ride.render();
        const {R,mode,cam,player}=ride;
        return {mode,eye:cam.position.toArray(),x:player.x,y:player.y,z:player.z,error:R.getContext().getError()};
      });
      assert.equal(info.error,0);
      if(shots){
        mkdirSync(shots,{recursive:true});
        await p.screenshot({path:shots+'/'+(apple?'phone':'desk')+'-'+id+'.jpg',quality:94});
      }
      return info;
    };
    const base=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
    base.searchParams.set('quality','explore');
    for(const [id,ground,u,v,x,z] of [
      ['southbend','field',304.4,-503.5,305.5,-515],['gatefivefront','wicket',248.3,-306.5,248.46,-303.23]
    ]){
      await p.goto(base.href,{waitUntil:'domcontentloaded'});
      await p.fill('#mapSearch','#'+id);
      await p.keyboard.press('Enter');
      await p.click('#mapPhoto');
      const photo=await draw(id);
      assert.equal(await p.inputValue('#gardenFacing'),'#'+id);
      assert.equal(photo.mode,'air');
      assert.ok(Math.hypot(photo.eye[0]-u,photo.eye[2]-v)<.01);
      if(ground==='field')assert.ok(Math.abs(photo.eye[1]-49.65)<.01);
      if(ground==='wicket'){
        await p.click('#bExplore');
        await p.waitForSelector('#mapPhoto');
        await p.click('#rideHere');
      }else await p.click('#gardenRide');
      const walk=await draw(ground);
      assert.equal(walk.mode,'ride');
      assert.equal(new URL(p.url()).hash,'#campus/'+ground);
      assert.ok(Math.hypot(walk.x-x,walk.z-z)<.04);
      if(ground==='field')assert.ok(Math.abs(walk.y-27.57)<.02);
    }
    assert.deepEqual(errors,[]);
    console.log(apple?'WebKit':'Chromium','map search, both school views, athletics deck and Gate 5 walk passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
