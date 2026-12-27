// Exercise the actual keyboard and touch paths, with a fixed simulation clock.
const {chromium}=require('playwright');
const {writeFileSync}=require('node:fs');
const {join}=require('node:path');
const assert=require('node:assert/strict');

async function check(browser,quality){
  const page=await browser.newPage({viewport:{width:1120,height:710},hasTouch:true,reducedMotion:'reduce'});
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
  url.hash='parkride';url.searchParams.set('quality',quality);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',e=>{if(e.type()==='error'&&/shader|WebGL|THREE/i.test(e.text()))errors.push(e.text())});
  await page.addInitScript(()=>{
    const raf=window.requestAnimationFrame;
    window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
  });
  await page.goto(url.href);
  await page.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:180000});
  const run=async(steps,name)=>{
    const state=await page.evaluate(({steps,save})=>{
      for(let i=0;i<steps;i++)ride.tick(.025);
      ride.render();
      const get=id=>ride.S.getObjectByName(id);
      return {quality:ride.quality,v:ride.bike.v,angle:get('Left brake lever').rotation.y,
        left:get('Left glove').morphTargetInfluences,right:get('Right glove').morphTargetInfluences,
        bell:get('Bell paddle').rotation.y,error:ride.R.getContext().getError(),
        frame:save?ride.R.domElement.toDataURL().split(',')[1]:null};
    },{steps,save:!!(name&&process.env.RIDE_PROOF)});
    if(state.frame)writeFileSync(join(process.env.RIDE_PROOF,quality+'-'+name+'.png'),Buffer.from(state.frame,'base64'));
    assert.equal(state.quality,quality);
    assert.equal(state.error,0);
    assert.deepEqual(errors,[]);
    assert.equal(state.left[0],state.right[0]);
    assert.equal(state.right[1],0);
    return state;
  };
  await page.keyboard.down('w');
  const pedal=await run(57,'pedal');
  await page.keyboard.up('w');
  assert.ok(pedal.v>2&&pedal.angle===0);
  await page.keyboard.down('s');
  const braking=await run(6,'braking');
  await page.keyboard.up('s');
  assert.ok(braking.v<pedal.v&&braking.angle<-.13&&braking.left[0]>.94);
  await page.keyboard.press('Space');
  const ring=await run(3,'ring');
  assert.ok(ring.left[1]>.95&&ring.bell>.1);
  const released=await run(15);
  assert.ok(!released.angle&&!released.bell&&!released.left[1]);
  const session=await page.context().newCDPSession(page);
  const touch=(type,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:630,y}]:[]});
  await touch('touchStart',320);
  await touch('touchMove',347);
  const half=await run(6,'half');
  await touch('touchEnd');
  assert.ok(half.left[0]>.4&&half.left[0]<.55);
  assert.equal((await run(15)).left[0],0);
  console.log(quality,'full and partial pulls, bell and release passed');
  await page.close();
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{for(const q of ['compact','full'])await check(browser,q)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
