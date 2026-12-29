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
  if(view==='brickride')await page.getByRole('button',{name:/^Qianse Garden · Brick walk/}).click();
  if(view==='moonjets')await page.getByRole('button',{name:/^Yueming · Twelve jets/}).click();
  if(view==='kycourtyard')await page.getByRole('button',{name:/^Kangyi · Looking back/}).click();
  if(view==='firebays')await page.getByRole('button',{name:/^Fire station · Appliance bays/}).click();
  if(view==='estatesgrove')await page.getByRole('button',{name:/^Estates School · Garden/}).click();
  if(view==='yuxiubays')await page.getByRole('button',{name:/^Yuxiu · Hill parking/}).click();
  if(view==='serenityline')await page.getByRole('button',{name:/^Funing Road · Kindergarten crossing/}).click();
  if(view==='tennisnet')await page.getByRole('button',{name:/^Cultural Club · Baseline/}).click();
  if(view==='fulinsigns')await page.getByRole('button',{name:/^Zone B · Eleventh Street signs/}).click();
  if(view==='fuhuaterrace')await page.getByRole('button',{name:/^Zone C · 22nd Street balconies/}).click();
  if(view==='convention')await page.getByRole('button',{name:/^Convention centre/}).click();
  if(view==='suvturn')await page.getByRole('button',{name:/^18th Street · Parked SUV/}).click();
  if(view==='administration')await page.getByRole('button',{name:/^Clifford School · Administration/}).click();
  if(view==='horizon')await page.getByRole('button',{name:/^Tianhu · Horizon sign/}).click();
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
    assert.ok(Math.hypot(result.x-114.48,result.z+525.7)<.05);
  }else if(view==='brickride'){
    assert.equal(result.mode,'ride');
    assert.ok(Math.hypot(result.x-120.03,result.z+336)<.05);
  }else if(view!=='lakeview'){
    const [x,y,z,start,bx,bz]={
      moonjets:[-973,44.75,671.6,'#moonentry',-993.739,691.179],
      kycourtyard:[-257.2,15.55,837.5,'#kywalk',-290.6,837.15],
      firebays:[-455,17.199,893,'#firecourt',-461.6,859],
      estatesgrove:[-688,14.85,-61,'#estatesdrive',-688,-112],
      yuxiubays:[-1099,28.14,105.6,'#yuxiuclimb',-1118,102.35],
      serenityline:[1171.7,35.81,209.5,'#serenity',1171.17,208.75],
      tennisnet:[675,32.42,-393,'#tenniscourt',699.5,-382.5],
      fulinsigns:[613.5,35.514,-207.7,'#fulin11',659,-208.69],
      fuhuaterrace:[439,31.925,212,'#fuhua22',480,213.73],
      marina:[510,null,751,'#lakepier',568.02,801.21],
      convention:[665.57,null,-906.44,'#office',739.52,-903.97],
      suvturn:[218.28,24.67,-519.07,'#turn18',218.28,-519.07],
      administration:[294.5,35.12,-152.45,'#schoolcourt',290,-152.45],
      horizon:[1317,36.06,87.1,'#tianhuroad',1321.06,86.7]
    }[view];
    assert.equal(result.mode,'air');
    assert.ok(Math.hypot(result.eye[0]-x,result.eye[2]-z)<(view==='convention'?.2:.05));
    if(y!==null)assert.ok(Math.abs(result.eye[1]-y)<.05);
    await page.click('#gardenRide');
    const bike=await page.evaluate(()=>{
      for(let i=0;i<8;i++)ride.tick(.05);
      return [ride.mode,ride.bike.x,ride.bike.z];
    });
    assert.equal(new URL(page.url()).hash,start);
    assert.equal(bike[0],'ride');
    assert.ok(Math.hypot(bike[1]-bx,bike[2]-bz)<(view==='convention'?.2:.1));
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
    await launch(browser,'moonjets','compact',false);
    await launch(browser,'kycourtyard','full',true);
    await launch(browser,'firebays','compact',false);
    await launch(browser,'estatesgrove','full',false);
    await launch(browser,'yuxiubays','compact',true);
    await launch(browser,'parkride','compact',true);
    await launch(browser,'lakeview','full',true);
    await launch(browser,'parkride','compact',false);
    await launch(browser,'brickride','full',false);
    await launch(browser,'convention','compact',true);
    await launch(browser,'convention','full',false);
    await launch(browser,'marina','full',false);
    await launch(browser,'horizon','compact',true);
    await launch(browser,'suvturn','full',false);
    await launch(browser,'administration','compact',true);
    await launch(browser,'fulinsigns','compact',true);
    await launch(browser,'fuhuaterrace','full',false);
    await launch(browser,'serenityline','full',false);
    await launch(browser,'tennisnet','compact',true);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
