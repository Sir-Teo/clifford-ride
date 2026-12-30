// Open the documented view, then join the same walkers on the ground.
const {chromium,webkit}=require('playwright');
const {readFileSync}=require('node:fs');
const assert=require('node:assert/strict');
(async()=>{
  const phone=!!process.env.WEBKIT,url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  const doc=readFileSync(require.resolve('../docs/estates-track.md'),'utf8');
  url.hash=doc.split('## Walkers on the oval')[1].match(/#survey\/[^)]+/)[0];
  const browser=await (phone?webkit:chromium).launch(phone?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
  });
  try{
    const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:960,height:540},
      hasTouch:phone,isMobile:phone,reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url.href);
    await page.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:120000});
    const sample=()=>page.evaluate(async()=>{
      for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);
      const {cam,life,player,R,mode}=ride;
      const walkers=life.estate.filter(o=>{
        if(!o.visible||o.path.area!=='track')return false;
        const p=cam.position.clone().set(o.x,o.ground+.8,o.z).project(cam);
        return Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))<1;
      }).map(o=>({i:o.i,x:o.x,z:o.z}));
      return {mode,walkers,x:player.x,z:player.z,gl:R.getContext().getError()};
    });
    const view=await sample();
    assert.equal(view.mode,'air');
    assert.ok(view.walkers.length>=2,JSON.stringify(view));
    await page.click('#bRideHere');
    await page.waitForFunction(()=>ride.mode==='ride');
    const walk=await sample();
    assert.ok(Math.hypot(walk.x+593.3,walk.z-11.5)<.1);
    for(const a of view.walkers.filter(o=>o.z> -10)){
      const b=walk.walkers.find(o=>o.i===a.i);
      assert.ok(b&&b.z>a.z&&Math.abs(a.x-b.x)<.01,JSON.stringify({view,walk}));
    }
    assert.equal(view.gl+walk.gl,0);
    assert.deepEqual(errors,[]);
    console.log({view,walk});
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
