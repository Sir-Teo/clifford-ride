// CHROMIUM_PATH=/usr/bin/chromium node tests/garden-ride.cjs
// Check direct street bookmarks and the switches from the viewpoint menu.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');

async function run(browser,label){
  const button=label==='#garden';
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
  await page.route('https://fonts.googleapis.com/**',r=>r.abort());
  await page.goto(url.href);
  await page.waitForFunction(()=>!document.getElementById('load')||
    document.getElementById('load').classList.contains('failed'));
  assert.equal(await page.locator('#load').count(),0,errors.join('\n')||'Boot failed');
  const choices={'#garden':'#ride18','#yuzheng':'#yuzhengride','#kangyifront':'#kangyi'};
  const expected=choices[label]||label;
  if(choices[label]){
    assert(await page.locator('#gardenFacing').isVisible());
    await page.locator('#gardenRide').click();
    assert.equal(new URL(page.url()).hash,expected);
  }
  const snapshot=()=>page.evaluate(()=>({
    mode:ride.mode,x:ride.bike.x,z:ride.bike.z,speed:ride.bike.v,h:ride.bike.h,
    pan:ride.look.x,tilt:ride.look.y
  }));
  const step=n=>page.evaluate(n=>{for(let i=0;i<n;i++)ride.tick(.05)},n);
  await step(4);
  const start=await snapshot();
  assert.equal(start.mode,'ride');
  assert.equal(start.speed,0);
  assert.equal(start.pan,0);
  assert.equal(start.tilt,0);
  const {rideStart}=await import('../ride-starts.js');
  const pose=rideStart(expected);
  assert.ok(Math.hypot(start.x-pose.x,start.z-pose.z)<5);
  await page.keyboard.press('c');
  await step(80);
  assert.deepEqual(await snapshot(),start,label+' moved without input');
  assert.equal(await page.locator('#journey,#guidedRides,#bCruise,#tip').count(),0);
  if(button){
    // Exercise real touch events, including cancellation without a pointerup.
    const cdp=await page.context().newCDPSession(page);
    const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,
      touchPoints:x?[{x,y,id:1}]:[]});
    await touch('touchStart',160,370);
    await touch('touchMove',160,299);
    await page.waitForFunction(()=>document.querySelector('#stick i').style.transform.includes('-45px'),null,{timeout:10000});
    await step(25);
    assert.ok((await snapshot()).speed>1);
    await touch('touchMove',196,299);
    await page.waitForFunction(()=>!document.querySelector('#stick i').style.transform.startsWith('translate(0px'),null,{timeout:10000});
    await step(5);
    assert.ok((await snapshot()).h>start.h);
    await touch('touchCancel');
    await page.locator('#stick').waitFor({state:'hidden',timeout:10000});
  }
  assert.deepEqual(errors,[]);
  await page.close();
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const hashes=process.argv.slice(2);
    for(const hash of hashes.length?hashes:['#garden','#ride18','#yuzheng','#kangyifront','#ride9'])await run(browser,hash);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
