// Verify real game launches from both types of gallery entry without a server.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');

async function launch(browser,view,quality,night){
  const page=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1140,height:770}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  await page.addInitScript(()=>{
    const raf=window.requestAnimationFrame;
    window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
  });
  await page.goto(pathToFileURL(resolve(process.argv[2]||'dist/views','index.html')).href);
  if(view==='parkride')await page.getByRole('button',{name:/^Qianse Garden · Tortoise/}).click();
  if(view==='convention')await page.getByRole('button',{name:/^Convention centre/}).click();
  if(view==='marina')await page.getByRole('button',{name:/^Boat slips/}).click();
  if(quality==='compact')await page.getByRole('button',{name:'Compact'}).click();
  if(night)await page.getByRole('button',{name:'Night'}).click();
  await page.click('#open');
  await page.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:180000});
  assert.equal(new URL(page.url()).hash,'#'+view);
  const result=await page.evaluate(()=>{
    for(let i=0;i<5;i++)ride.tick(.05);
    ride.render();
    const {mode,quality,cam,S,R,bike}=ride;
    return {mode,quality,x:bike.x,z:bike.z,eye:cam.position.toArray(),
      light:S.children.find(o=>o.isDirectionalLight).intensity,err:R.getContext().getError()};
  });
  assert.deepEqual(errors,[]);
  assert.equal(result.err,0);
  assert.equal(result.quality,quality);
  assert.equal(result.light<1,night);
  if(view==='parkride'){
    assert.equal(result.mode,'ride');
    assert.ok(Math.hypot(result.x-120.48,result.z+329.7)<.05);
  }else if(view==='marina'){
    assert.equal(result.mode,'air');
    assert.ok(Math.hypot(result.eye[0]-510,result.eye[2]-751)<.05);
    await page.click('#gardenRide');
    const bike=await page.evaluate(()=>{
      for(let i=0;i<8;i++)ride.tick(.05);
      return [ride.mode,ride.bike.x,ride.bike.z];
    });
    assert.equal(new URL(page.url()).hash,'#lakepier');
    assert.equal(bike[0],'ride');
    assert.ok(Math.hypot(bike[1]-568.02,bike[2]-801.21)<.1);
    assert.deepEqual(errors,[]);
  }else if(view==='convention'){
    assert.equal(result.mode,'air');
    assert.ok(Math.hypot(result.eye[0]-665.57,result.eye[2]+906.44)<.2);
    await page.click('#gardenRide');
    const bike=await page.evaluate(()=>{
      for(let i=0;i<8;i++)ride.tick(.05);
      return [ride.mode,ride.bike.x,ride.bike.z];
    });
    assert.equal(new URL(page.url()).hash,'#office');
    assert.equal(bike[0],'ride');
    assert.ok(Math.hypot(bike[1]-739.52,bike[2]+903.97)<.2);
    assert.deepEqual(errors,[]);
  }else{
    assert.equal(result.mode,'air');
    assert.ok(Math.hypot(result.eye[0]-280,result.eye[2]-739.6)<.05);
  }
  console.log('Offline launch passed',view,quality,night?'night':'day');
  await page.close();
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    await launch(browser,'parkride','compact',true);
    await launch(browser,'lakeview','full',true);
    await launch(browser,'parkride','compact',false);
    await launch(browser,'convention','compact',true);
    await launch(browser,'convention','full',false);
    await launch(browser,'marina','full',false);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
