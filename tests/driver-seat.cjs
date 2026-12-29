// Start from a direct link, switch cameras on the same lane and park.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const apple=!!process.env.WEBKIT,quality=process.env.QUALITY||'compact';
(async()=>{
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  url.searchParams.set('quality',quality);
  url.hash='driver';
  const browser=await (apple?webkit:chromium).launch(apple?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:apple?{width:375,height:812}:{width:1280,height:720},
      hasTouch:apple,isMobile:apple,reducedMotion:'reduce'});
    const errors=[],navigations=[];
    p.setDefaultTimeout(90000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(r.isNavigationRequest())navigations.push(r.url())});
    await p.addInitScript(()=>{
      const frame=requestAnimationFrame;
      window.requestAnimationFrame=fn=>fn.name==='frame'?0:frame(fn);
    });
    await p.goto(url.href,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'));
    const tick=async(tag,n=1)=>{
      const info=await p.evaluate(n=>{
        for(let i=0;i<n;i++)ride.tick(.05);
        ride.render();
        const {cam,R,S,driving,player}=ride;
        const obj=name=>S.getObjectByName(name);
        const seat=obj('Driver seat');
        return {x:player.x,z:player.z,v:player.v,eye:cam.position.toArray(),
          active:driving.active,seat:seat.visible,car:obj('Player sedan').visible,
          reverse:!!obj('Reverse path')?.visible,wiper:obj('Wiper blade').rotation.z,
          wheel:obj('Steering wheel').rotation.z,needle:obj('Road speed').rotation.z,
          error:R.getContext().getError()};
      },n);
      assert.equal(info.error,0);
      assert.ok(info.eye.every(Number.isFinite));
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/seat-'+(apple?'phone':quality)+'-'+tag+'.jpg',quality:94});
      return info;
    };
    const initial=await tick('start',4);
    assert.ok(initial.active&&initial.seat&&!initial.car&&!initial.reverse);
    assert.equal(await p.getAttribute('#driveView','aria-pressed'),'true');
    const switchCamera=async()=>apple?p.tap('#driveView'):p.keyboard.press('v');
    await switchCamera();
    const chase=await tick('follow');
    assert.ok(!chase.seat&&chase.car&&chase.x===initial.x&&chase.z===initial.z);
    await switchCamera();
    await p.keyboard.down('w');
    const moving=await tick('moving',12);
    await p.keyboard.up('w');
    assert.ok(moving.seat&&moving.v>1&&moving.needle!==initial.needle);
    await p.keyboard.down('Space');await tick('stop',12);await p.keyboard.up('Space');
    await p.keyboard.down('s');
    const backup=await tick('back',7);
    assert.ok(backup.reverse&&!backup.seat&&!backup.car&&backup.v<0);
    await p.keyboard.up('s');
    await p.keyboard.down('w');await tick('forward',9);await p.keyboard.up('w');
    await p.keyboard.down('d');
    const turned=await tick('turn',3);
    await p.keyboard.up('d');
    assert.ok(turned.seat&&!turned.reverse&&turned.wheel<0);
    await p.keyboard.press('r');
    const wet=await tick('rain',43);
    assert.ok(Math.abs(wet.wiper)>.0001);
    await p.keyboard.press('f');
    const parked=await tick('parked',4);
    assert.ok(!parked.active&&!parked.seat&&parked.car&&!parked.reverse);
    assert.equal(await p.isVisible('#driveView'),false);
    assert.equal(navigations.length,1);
    assert.deepEqual(errors,[]);
    console.log(apple?'WebKit':quality,'driver seat, lane, steering, reverse guides, rain and exit passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
