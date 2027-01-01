// Test the public landing URL with no location fragment or quality override.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const root=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
const apple=!!process.env.WEBKIT;
const tag=apple?'phone':'desktop';
(async()=>{
  const browser=await (apple?webkit:chromium).launch(apple?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:apple?{width:390,height:844}:{width:1366,height:800},
      hasTouch:apple,isMobile:apple,reducedMotion:'reduce'});
    const errors=[],requests=[];
    p.setDefaultTimeout(110000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>requests.push(new URL(r.url()).pathname));
    // Opening the home URL should always try 3D, even if a checkpoint
    // survived the last visit and the browser reports very little RAM.
    await p.addInitScript(()=>{
      Object.defineProperty(navigator,'deviceMemory',{value:2,configurable:true});
      if(!location.hash&&!location.search){
        sessionStorage.setItem('clifford-ride-active','#explore/82/-188/2.4');
        sessionStorage.setItem('clifford-ride-compact-pending','1');
      }
    });
    await p.goto(root.href,{waitUntil:'domcontentloaded'});
    await p.waitForSelector('#load',{state:'detached'});
    assert.deepEqual(errors,[]);
    assert.equal(await p.isVisible('#explorer'),false);
    // A plain visit opens on the map. The view from the air is one press away.
    assert.ok(await p.isVisible('#startMap .qfStart'));
    await p.click('#startMap .qfAir');
    await p.waitForSelector('#startMap',{state:'detached'});
    assert.ok(await p.isVisible('#airTools'));
    assert.ok(await p.isVisible('#bRideHere'));
    assert.ok(await p.isVisible('#bDrive'));
    assert.ok(await p.isVisible('#bPlaces'));
    assert.equal(requests.some(u=>u.endsWith('/map.json')||u.endsWith('/map-ride.js')),false);
    const view=()=>p.evaluate(()=>[ride.mode,ride.goal.x,ride.goal.z,ride.goal.d,ride.goal.p,ride.R.getContext().getError()]);
    const home=await view();
    assert.equal(home[0],'air');assert.equal(home[5],0);
    assert.ok(home[3]>700&&home[3]<2400);
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/home-'+tag+'.jpg',quality:90});
    await p.click('#airTilt');
    assert.ok((await view())[4]>1.4);
    await p.click('#airTilt');
    await p.locator('#view').evaluate(canvas=>canvas.dispatchEvent(new WheelEvent('wheel',
      {clientX:innerWidth/2,clientY:innerHeight/2,deltaY:-140,cancelable:true})));
    assert.ok((await view())[3]<home[3]);
    await p.click('#bRideHere');
    await p.waitForFunction(()=>ride.mode==='ride'&&!ride.fly);
    assert.equal((await view())[5],0);
    await p.click('#bPause');await p.click('#tab-photo');await p.click('#pzFlat');
    await p.waitForSelector('#mapSearch');
    assert.ok(new URL(p.url()).hash.startsWith('#explore/'));
    assert.deepEqual(errors,[]);
    console.log(tag,home,'3D home, zoom, tilt, ride and street map passed');
    await p.close();
    const fallback=await browser.newPage();
    await fallback.addInitScript(()=>{
      const original=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(name,...args){
        return name.startsWith('webgl')?null:original.call(this,name,...args);
      };
    });
    await fallback.goto(root.href);
    await fallback.waitForSelector('#mapSearch');
    assert.ok(new URL(fallback.url()).hash.startsWith('#explore/'));
    const pickup=new URL(root);
    pickup.searchParams.set('quality','compact');
    pickup.hash='drive/-1115/648.4/3.14159';
    await fallback.goto(pickup.href);
    await fallback.waitForSelector('#mapSearch');
    await fallback.waitForFunction(()=>location.hash.startsWith('#explore/'));
    const [x,z]=new URL(fallback.url()).hash.split('/').slice(1).map(Number);
    assert.ok(Math.hypot(x+1115,z-648.4)<.1);
    console.log(tag,'home and pickup no WebGL fallback passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
