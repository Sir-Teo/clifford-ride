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
      const {player:b,S}=ride;
      return {quality:ride.quality,v:b.v,x:b.x,z:b.z,h:b.h,
        oldRig:!!S.getObjectByName('Left brake lever'),error:ride.R.getContext().getError(),
        frame:save?ride.R.domElement.toDataURL().split(',')[1]:null};
    },{steps,save:!!(name&&process.env.RIDE_PROOF)});
    if(state.frame)writeFileSync(join(process.env.RIDE_PROOF,quality+'-'+name+'.png'),Buffer.from(state.frame,'base64'));
    assert.equal(state.quality,quality);
    assert.equal(state.error,0);
    assert.deepEqual(errors,[]);
    assert.equal(state.oldRig,false);
    return state;
  };
  const start=await run(1);
  await page.keyboard.down('w');
  const walking=await run(24,'walk');
  assert.ok(Math.abs(walking.v-1.8)<.001);
  await page.keyboard.down('Shift');
  const sprint=await run(14,'sprint');
  assert.ok(Math.abs(sprint.v-4.2)<.001);
  await page.keyboard.up('w');
  await page.keyboard.up('Shift');
  const stopped=await run(1);
  assert.equal(stopped.v,0);
  assert.ok(Math.hypot(start.x-stopped.x,start.z-stopped.z)>2.5);
  const session=await page.context().newCDPSession(page);
  const touch=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints});
  const base={x:238,y:419,id:1},left={...base,y:392},right={x:742,y:297,id:2};
  await touch('touchStart',base);
  await touch('touchMove',left);
  await page.waitForFunction(()=>!document.getElementById('stick').hidden);
  const half=await run(6,'partial');
  assert.ok(half.v>.8&&half.v<.95);
  await touch('touchStart',left,right);
  await touch('touchMove',left,{...right,x:right.x+110});
  await page.waitForFunction(h=>ride.player.h>h+.52,half.h,{timeout:6000});
  const turned=await run(10);
  await touch('touchEnd');
  assert.ok(turned.h-half.h>.52&&turned.v>.8,JSON.stringify([turned.h,half.h,turned.v]));
  assert.equal((await run(3)).v,0);
  console.log(quality,'walk, sprint, two-thumb movement and release passed');
  await page.close();
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{for(const q of ['compact','full'])await check(browser,q)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
