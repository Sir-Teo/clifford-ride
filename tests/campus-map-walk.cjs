// Tap the raised pool stand and the tiled court walk in the packed map.
// The building outline used to redirect the first tap to Fuyin Road.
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
    const {campusStops}=await import('../campus-grounds.js');
    const deck=[[265,-529,'startline'],[276,-550,'northbend'],[305,-562,'skipping'],
      [330,-541,'goal'],[353,-530,'sandpit'],[305,-497,'midfield']];
    const plaza=[[248,-155,'portico'],[295,-151,'stool'],[316,-159,'twinpalms'],
      [301,-159,'gable'],[307.65,-155,'upperfront'],[307.65,-161.25,'lowerfront']];
    for(const [x,z,id] of [...plaza,...deck,[381,-239,'stand'],[389,-339.35,'sideline'],[325,45,'garden']]){
      const stop=campusStops.find(s=>s.id===id);
      url.hash='explore/'+(x-10)+'/'+z+'/6';
      await p.goto(url.href);
      await p.waitForSelector('#load',{state:'detached'});
      await p.touchscreen.tap(width/2+60,height/2);
      await p.waitForFunction(name=>document.querySelector('#locName').textContent===name,stop.en);
      assert.match(await p.textContent('#locDetail'),/3D start/);
      await p.tap('#exploreLang');
      assert.equal(await p.textContent('#locName'),stop.zh);
      await p.tap('#exploreLang');
      if(id!=='garden'){
        await p.tap('#mapCycle');
        await p.waitForSelector('#bikeAim');
        const [,X,Z]=new URL(p.url()).hash.split('/');
        assert.ok(Math.hypot(X-stop.x,Z-stop.z)<.01,id);
        assert.equal(await p.textContent('#locName'),stop.en);
        // campus-photos.cjs exercises the corresponding 3D starts.
        if(id!=='stand'&&id!=='sideline'){await p.goto('about:blank');continue}
        if(id==='stand'){
          await p.tap('#mapCycle');
          await p.waitForSelector('#bikeAim',{state:'hidden'});
          assert.equal(await p.textContent('#locName'),stop.en);
        }else{
          await p.keyboard.down('ArrowLeft');
          await p.waitForFunction(()=>document.querySelector('#locDetail').textContent.includes('m/s'));
          await p.waitForTimeout(300);
          await p.keyboard.up('ArrowLeft');
        }
      }
      await p.tap('#rideHere');
      await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'));
      const hash=new URL(p.url()).hash;
      if(id==='sideline')assert.ok(hash.startsWith('#bike/'));
      else assert.equal(hash,'#campus/'+id);
      const [a,b,h,gl]=await p.evaluate(()=>{
        ride.tick(.05);ride.render();
        return [ride.player.x,ride.player.z,ride.player.y,ride.R.getContext().getError()];
      });
      if(id==='sideline'){
        const [,X,Z]=hash.split('/');
        assert.ok(a<stop.x-.1&&Math.abs(b-stop.z)<.03&&Math.hypot(X-a,Z-b)<.01);
      }else assert.ok(Math.hypot(a-stop.x,b-stop.z)<.03,[a,b,id]);
      if(id==='stand')assert.ok(h>37&&h<38,h);
      assert.equal(gl,0);
      console.log(id,a,b,h);
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
