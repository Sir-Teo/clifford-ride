// Freeze the animation loop on a local source build. Keep the road,
// contact and vehicle code running with the same 50 ms input steps.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
async function audit(hash,checks,touch,total){
  const quality=touch?'compact':'full';
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  url.searchParams.set('quality',quality);
  url.hash=hash;
  const browser=await (touch?webkit:chromium).launch(touch?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1060,height:642},
      hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
    });
    await p.route('**/app.js',async route=>{
      const response=await route.fetch();
      const body=(await response.text()).replace('window.ride={','window.ride={VR,laneOffset,dodge,eastParkingShift,indexCar,access,thingH,by,playerModel,surf,blocked,clearFoot,nearRoad,');
      await route.fulfill({response,body});
    });
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:150000});
    await p.evaluate(()=>{
      const {driving}=ride,{enter,exit}=driving;
      const passed=new Map();
      let start;
      driving.enter=(...args)=>{
        if(!enter(...args))return false;
        start=[driving.car.x,driving.car.z];
        return true;
      };
      driving.exit=(...args)=>{
        if(!exit(...args))return false;
        passed.set(start.join(','),start);
        return true;
      };
      window.departures=()=>Array.from(passed.values());
    });
    for(const check of checks){
      await check(p,quality);
      assert.deepEqual(errors,[]);
    }
    const rows=await p.evaluate(()=>window.departures());
    if(total)assert.equal(rows.length,total);
    if(process.env.DRIVE_LOG)require('node:fs').writeFileSync(
      require('node:path').join(process.env.DRIVE_LOG,quality+'-checked.json'),JSON.stringify(rows));
    console.log(quality,rows.length,'distinct departures');
  }finally{await browser.close()}
}
module.exports=function run(hash,checks,both=true,total){
  (async()=>{
    for(const touch of both?[false,true]:[!!process.env.WEBKIT])await audit(hash,checks,touch,total);
  })().catch(e=>{console.error(e);process.exitCode=1});
};
