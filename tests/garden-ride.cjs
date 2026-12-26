// CHROMIUM_PATH=/usr/bin/chromium node tests/garden-ride.cjs
// Use the same held game clock as planner.cjs. The gate look only runs
// with ordinary motion, so keep the OS preference at no-preference.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');

async function run(browser,button){
  const label=button?'#garden':'#ride18';
  const page=await browser.newPage({
    viewport:button?{width:390,height:844}:{width:1280,height:800},
    isMobile:button,hasTouch:button,reducedMotion:'no-preference'
  });
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(300000);
  await page.addInitScript(()=>{
    const gl=WebGL2RenderingContext.prototype;
    for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
      gl[name]=()=>{};
    }
    const raf=window.requestAnimationFrame;
    window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn);
    let seed=66;
    Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  });
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
  url.hash=label;
  console.log('Opening',url.href);
  await page.goto(url.href);
  await page.waitForFunction(()=>!document.getElementById('load')||
    document.getElementById('load').classList.contains('failed'));
  assert.equal(await page.locator('#load').count(),0,errors.join('\n')||'Boot failed');
  const buttonEl=page.locator('#gardenRide');
  if(button){
    assert.equal(await page.evaluate(()=>ride.mode),'air');
    assert(await buttonEl.isVisible(),'ride button missing');
    await buttonEl.tap();
  }
  const report=await page.evaluate(async()=>{
    const {COURT}=await import('./garden-lane.js');
    const W=await import('./world.js');
    const {bike,cam,tick}=window.ride;
    const gate=cam.position.clone().set(COURT.x,W.ground(COURT.x,COURT.z)+1.3,COURT.z);
    const direction=cam.position.clone();
    const state=()=>document.getElementById('journey').dataset.state;
    function pose(){
      cam.getWorldDirection(direction);
      const screen=gate.clone().project(cam);
      const target=Math.atan2(COURT.x-cam.position.x,cam.position.z-COURT.z);
      const heading=Math.atan2(direction.x,-direction.z);
      const degrees=a=>+(a*180/Math.PI).toFixed(2);
      return {x:+bike.x.toFixed(3),z:+bike.z.toFixed(3),speed:+bike.v.toFixed(3),
        road:bike.on?.r?.n,heading:degrees(bike.h),look:degrees(heading),
        gate:degrees(target),error:degrees(Math.acos(Math.cos(heading-target))),
        screen:[+screen.x.toFixed(3),+screen.y.toFixed(3),+screen.z.toFixed(3)],
        cruise:document.getElementById('bCruise').getAttribute('aria-pressed'),
        mode:ride.mode,fly:ride.fly,state:state(),guide:document.getElementById('bCruise').textContent};
    }
    tick(.05);tick(.05);
    const start=pose();
    let frames=0,mid=null,drift=0,maxStep=0;
    for(;frames<900&&state()==='riding';frames++){
      const x=bike.x,z=bike.z;
      tick(.05);
      drift=Math.max(drift,Math.abs(bike.z-start.z));
      maxStep=Math.max(maxStep,Math.hypot(bike.x-x,bike.z-z));
      if(!mid&&bike.x>180)mid=pose();
    }
    const end=pose();
    for(let i=0;i<40;i++)tick(.05);
    return {start,mid,end,parked:pose(),frames,drift,maxStep,
      notice:document.getElementById('tourNotice').textContent};
  });
  console.log(label,report);
  assert.deepEqual(errors,[]);
  assert(!(await page.locator('#gardenStop').isVisible()));
  const {start,mid,end,parked,frames,drift,maxStep,notice}=report;
  assert(mid,'route never reached the middle of the street');
  for(const sample of [start,mid,end,parked]){
    assert.equal(sample.mode,'ride');
    assert.equal(sample.fly,false);
    assert.equal(sample.road,'绿怡花园十八街');
    assert(Math.abs(sample.z+524)<2,'bike left 18th Street');
    assert(Math.abs(sample.heading-90)<15,'bike turned away from junction');
  }
  assert(Math.abs(start.x-158)<1);
  assert(Math.abs(mid.x-180)<1);
  for(const sample of [start,mid]){
    assert.equal(sample.state,'riding');
    assert.equal(sample.cruise,'true');
    assert.equal(sample.guide,'Guided');
    assert(Math.abs(sample.look-sample.heading)<2,'early look away from travel');
  }
  assert(mid.speed>1 && frames>150 && frames<900);
  assert(drift<2 && maxStep<.5,'bike skipped part of route');
  for(const sample of [end,parked]){
    assert.equal(sample.state,'arrived');
    assert.equal(sample.cruise,'false');
    assert.equal(sample.speed,0);
    assert(Math.abs(sample.x-210)<1.2);
    assert(sample.look>145,'camera did not turn to the right');
    assert(sample.error<12,'camera failed to finish looking toward the courtyard gate');
    const [x,y,depth]=sample.screen;
    assert(Math.abs(x)<1 && Math.abs(y)<1 && depth>0 && depth<1,'gate centre outside camera');
  }
  assert.equal(parked.x,end.x);
  assert.equal(parked.z,end.z);
  assert.match(notice,/Arrived · No\. 2, 18th Street/);
  assert(await page.locator('#bLake').isVisible());
  assert.equal(await page.locator('#bLake').textContent(),'View on map');
  // Continue the same playtest on 学院路 in the two travel directions.
  // A centreline pick should put the bicycle in its own lane. A road
  // with an island needs enough room to pass it without recovery.
  const through=await page.evaluate(dir=>{
    const {bike,tick,hop,setCruise}=window.ride;
    const mid=-523.45;
    hop(240.26,mid-13*dir,dir>0?Math.PI:0);
    setCruise(true);
    let nearest=Infinity,largest=0,samples=0,steps=0;
    for(;steps<350&&(bike.z-mid)*dir<8;steps++){
      const x=bike.x,z=bike.z;
      tick(.05);
      largest=Math.max(largest,Math.hypot(bike.x-x,bike.z-z));
      if(Math.abs(bike.z-mid)<3.4){
        nearest=Math.min(nearest,(240.26-bike.x)*dir);
        samples++;
      }
    }
    return {steps,samples,nearest,largest,road:bike.on?.r?.n};
  },button?1:-1);
  console.log('学院路',through);
  assert.equal(through.road,'学院路');
  assert(through.steps<350&&through.samples>15&&through.largest<.5,'ride interrupted at the booth');
  assert(through.nearest>1.45,'rider touched or crossed the island');
  assert.deepEqual(errors,[]);
  await page.close();
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    await run(browser,true);
    await run(browser,false);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
