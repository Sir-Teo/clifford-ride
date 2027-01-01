// Play the interface as a first-time visitor: opening, hints, menu, search,
// destination, driving, camera and the view from above, in three window sizes
// and both languages. SHOTS=folder saves a picture of each step.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const sizes={desktop:[1440,900],phone:[390,844],landscape:[844,390]};
const shots=process.env.SHOTS,only=process.env.SIZE;
(async()=>{
  const browser=await (process.env.WEBKIT?webkit:chromium).launch(process.env.WEBKIT?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    for(const [name,[width,height]] of Object.entries(sizes))for(const zh of [false,true]){
      if(only&&only!==name+(zh?'-zh':''))continue;
      const touch=name!=='desktop',tag=name+(zh?'-zh':'');
      const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch&&!process.env.WEBKIT,reducedMotion:'reduce'});
      const errors=[];
      p.setDefaultTimeout(300000);
      p.on('pageerror',e=>errors.push(e.message));
      await p.addInitScript(zh=>{
        if(zh)localStorage.setItem('ride-lang','zh');
        const raf=requestAnimationFrame;
        window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
      },zh);
      const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
      url.searchParams.set('quality','compact');
      await p.goto(url.href);
      let taps=0;
      const tap=async s=>{taps++;await (touch?p.tap(s):p.click(s))};
      const tick=n=>p.evaluate(n=>{for(let i=0;i<n;i++)ride.tick(.05);ride.render();return {mode:ride.mode,hash:location.hash,car:ride.driving.active,at:[ride.player.x,ride.player.z]}},n);
      const seen=s=>p.isVisible(s);
      const snap=async s=>{if(shots)await p.screenshot({path:shots+'/'+tag+'-'+s+'.png'})};
      // Every control on screen stays inside the window and clear of the others.
      const tidy=async(where,...list)=>{
        const boxes=[];
        for(const s of list){
          const b=await p.locator(s).boundingBox();assert.ok(b,where+' '+s);
          assert.ok(b.x>=-1&&b.y>=-1&&b.x+b.width<=width+1&&b.y+b.height<=height+1,where+' off screen '+s);
          for(const [t,c] of boxes)assert.ok(b.x>=c.x+c.width||c.x>=b.x+b.width||b.y>=c.y+c.height||c.y>=b.y+b.height,where+' '+s+' over '+t);
          boxes.push([s,b]);
        }
      };
      await p.waitForSelector('#startMap .qfStart');
      await tidy('opening','.qfHint','.qfLang','.qfSheet');
      assert.equal(await p.locator('.qfFavourites button').count(),6);
      await snap('1-start');
      // One press is enough, even before the streets are ready.
      await tap('.qfStart');
      await p.waitForSelector('#startMap',{state:'detached'});
      const start=await tick(140);
      assert.equal(taps,1);assert.equal(start.mode,'ride');assert.equal(start.hash,'#schoolcourt');
      assert.ok(await seen('#hint'));
      await tidy('walking','#radar','#bPause','#hint',...(touch?['#bRun','#bJump']:[]));
      await snap('2-walk');
      await p.keyboard.down('w');await tick(70);await p.keyboard.up('w');
      assert.ok(!(await p.textContent('#hint')).match(/W A S D|拇指行走/),'the first hint has been followed');
      await tap('#radar');
      assert.ok(await seen('#pause'));await p.waitForTimeout(400);
      await snap('3-map');
      await tap('.qfFind input');await p.fill('.qfFind input',zh?'学院路':'Xueyuan Road');
      await snap('4-search');
      await p.keyboard.press('Enter');
      await snap('4-picked');
      assert.deepEqual(await p.evaluate(()=>['pzGo','pzMark','pzCar'].map(id=>document.getElementById(id).hidden)),[false,false,true]);
      await tap('#pzGo');
      const road=await tick(140);
      assert.match(road.hash,/^#xueyuan/);
      await tap('#bPause');await tap('#pzCar');
      const car=await tick(40);
      assert.ok(car.car);
      await tidy('driving','#radar','#bPause','#driveMeter',...(touch?['#bDrive','#driveGas','#driveBrake','#driveHand','#driveHorn']:[]));
      await snap('5-drive');
      await p.keyboard.press('f');assert.ok(!(await tick(20)).car);
      await tap('#bPause');
      await tap('#tab-you');await snap('6-you');
      await p.locator('.pzPeople button').nth(1).click();
      if(await seen('#pause')){
        await tap('#tab-set');await snap('7-settings');
        await tap('#bRain');assert.equal(await p.getAttribute('#bRain','aria-pressed'),'true');await tap('#bRain');
        await p.locator('#credits summary').click();
        assert.ok(await seen('#credits a[href*=openstreetmap]'));
        await p.keyboard.press('Escape');
      }
      assert.ok(!await seen('#pause'));
      // A press on the street beside the menu closes it as well.
      await tap('#bPause');
      if(touch)await p.touchscreen.tap(width>height?width-12:30,width>height?height-12:12);else await p.mouse.click(width-20,height-20);
      assert.ok(!await seen('#pause'));
      await p.keyboard.press('v');const air=await tick(80);
      assert.equal(air.mode,'air');await tidy('above','#bPause','#bLand');await snap('8-above');
      await tap('#bLand');assert.equal((await tick(80)).mode,'ride');
      await p.keyboard.press('p');await tick(4);
      await tidy('camera','#lensClose','#shutter');assert.ok(!await seen('#radar'));await snap('9-camera');
      await tap('#lensClose');
      assert.deepEqual(errors,[]);
      console.log(tag,'passed');
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
