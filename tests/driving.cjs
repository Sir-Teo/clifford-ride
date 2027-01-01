// Follow the same pedestrian gate, hallway and classroom on one canvas.
// Only steering and time are controlled below. There is no warp or menu
// between driving, walking through Gate 5 and getting back into the car.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const apple=!!process.env.WEBKIT,quality=process.env.QUALITY||'compact';
const out=process.env.SHOTS;
(async()=>{
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  url.searchParams.set('quality',quality);
  if(process.env.DIRECT)url.hash='drive';
  const browser=await (apple?webkit:chromium).launch(apple?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:apple?{width:375,height:812}:{width:1280,height:720},
      hasTouch:apple,isMobile:apple,reducedMotion:'reduce'});
    const errors=[],navigations=[];
    p.setDefaultTimeout(90000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(r.isNavigationRequest())navigations.push(r.url())});
    p.on('console',m=>{if(m.type()==='error'&&/shader|WebGL|THREE/.test(m.text()))errors.push(m.text().slice(0,210))});
    await p.addInitScript(()=>{
      const frame=requestAnimationFrame;
      window.requestAnimationFrame=fn=>fn.name==='frame'?0:frame(fn);
    });
    await p.goto(url.href,{waitUntil:'domcontentloaded'});
    await p.waitForSelector('#load',{state:'detached'});
    const snap=async name=>{
      if(out)await p.screenshot({path:out+'/drive-'+(apple?'phone':quality)+'-'+name+'.jpg',quality:90});
    };
    const tick=async n=>p.evaluate(n=>{
      const {player:b,cam,R,driving}=ride;
      for(let i=0;i<n;i++)ride.tick(.05);
      ride.render();
      if(R.getContext().getError()||!cam.position.toArray().every(Number.isFinite))throw Error('Camera or graphics');
      return {x:b.x,z:b.z,v:b.v,h:b.h,road:b.on?.r.i,active:driving.active,cam:cam.position.toArray(),
        gear:document.getElementById('driveGear').textContent,speed:Number(document.getElementById('driveSpeed').textContent)};
    },n);
    if(!process.env.DIRECT){
      assert.equal(await p.isVisible('#explorer'),false);
      assert.equal(await p.evaluate(()=>ride.mode),'air');
      await p.click('#startMap .qfAir');
      await p.waitForSelector('#startMap',{state:'detached'});
      await p.click('#bDrive');
    }
    const start=await tick(5);
    assert.equal(start.active,true);
    assert.equal(start.road,192);
    assert.equal(start.speed,0);
    assert.equal(await p.isVisible('#driveMeter'),true);
    assert.equal(await p.isVisible('#bRun'),false);
    assert.equal(await p.isVisible('#openLens'),false);
    assert.equal(await p.isVisible('#pad'),apple);
    await snap('start');
    await p.keyboard.press('p');
    assert.equal(await p.isVisible('#lens'),false);
    const input=async (id,k,down)=>{
      if(!apple)return p.keyboard[down?'down':'up'](k);
      const box=await p.locator('#drive'+id).boundingBox();
      assert.ok(box&&box.y+box.height<=812&&box.x+box.width<=375);
      if(down){await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down()}
      else await p.mouse.up();
    };
    await input('Gas','w',true);
    const move=await tick(25);
    assert.ok(move.z>start.z+3&&move.speed>19&&move.gear==='D');
    await snap('gate');
    await input('Gas','w',false);
    await input('Hand',' ',true);
    const stop=await tick(40);
    assert.equal(stop.v,0);
    await input('Hand',' ',false);
    await p.keyboard.press('f');
    const foot=await tick(10);
    assert.ok(!foot.active&&Math.abs(foot.x-stop.x)>1.35);
    assert.equal(await p.isVisible('#driveMeter'),false);
    assert.equal(await p.isVisible('#openLens'),true);
    await snap('parked');
    const visit=await p.evaluate(()=>{
      const {player:b,key,tick,render,R}=ride;
      window.estate=R;
      function walk(x,z){
        // Run most of the way, then take short steps so nothing overshoots.
        const {controls}=ride;
        for(let i=0;i<900;i++){
          const d=Math.hypot(x-b.x,z-b.z);
          if(d<.025)break;
          const near=d<1.6;
          key.w=key.shift=near?0:1;controls.touch=near;controls.move.y=.25;
          b.h=Math.atan2(x-b.x,b.z-z);
          tick(Math.min(.05,d/.9));
        }
        key.w=key.shift=controls.move.y=0;controls.touch=false;
        for(let i=0;i<4;i++)tick(.05);
        if(Math.hypot(x-b.x,z-b.z)>.05||ride.interior)throw Error('Blocked '+[b.x,b.z,x,z]);
      }
      window.walkRoute=walk;
      // Cross on the stripes before doubling back to the pedestrian door.
      walk(b.x,-298.8);walk(247.1,-298.8);walk(247.1,-303.23);walk(258.125,-303.23);
      walk(258.125,-307.75);walk(304.5,-307.75);walk(304.5,-329.26);
      walk(290.45,-329.26);walk(290.45,-336.45);render();
      return document.getElementById('street').textContent;
    });
    assert.match(visit,/105/);
    assert.equal(await p.isVisible('#bDrive'),false);
    await snap('room105');
    await p.evaluate(()=>{
      walkRoute(290.45,-329.26);walkRoute(304.5,-329.26);
      walkRoute(304.5,-307.75);walkRoute(258.125,-307.75);walkRoute(258.125,-303.23);
      walkRoute(247.1,-303.23);walkRoute(247.1,-298.8);
      walkRoute(239.8,-298.8);
    });
    assert.equal(await p.evaluate(()=>ride.R===estate),true);
    assert.equal(await p.locator('#bDrive').textContent(),'Get in');
    await p.click('#bDrive');
    const again=await tick(5);
    assert.equal(again.z,stop.z);
    assert.equal(again.h,stop.h);
    await input('Brake','ArrowDown',true);
    await p.keyboard.down('a');
    const reverse=await tick(13);
    await p.keyboard.up('a');
    await input('Brake','ArrowDown',false);
    assert.ok(reverse.gear==='R'&&reverse.z<again.z-.45&&reverse.h>again.h+.05);
    await snap('reverse');
    await p.keyboard.press('v');await tick(45);
    assert.equal(await p.isVisible('#airTools'),true);
    assert.equal(await p.isVisible('#driveMeter'),false);
    await p.click('#bDrive');
    assert.ok((await tick(4)).active);
    assert.equal(navigations.length,1);
    assert.deepEqual(errors,[]);
    console.log(apple?'WebKit':quality,'driving, braking, Gate 5 on foot to 105 and back, reversing and steering passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
