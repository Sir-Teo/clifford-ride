// Run with the dev server active. RIDE_PROOF is an optional directory for
// matching PNGs from the street bookmarks and 20 map destinations.
const assert=require('node:assert/strict');
const nightFrame=require('./night-frame.cjs');
const {mkdirSync,writeFileSync}=require('node:fs');
const {join}=require('node:path');
const {chromium}=require('playwright');

async function review(browser,quality){
  const {rideStart,districts}=await import('../ride-starts.js');
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
  url.searchParams.set('quality',quality);
  const dir=process.env.RIDE_PROOF;
  if(dir)mkdirSync(dir,{recursive:true});
  const page=await browser.newPage({viewport:{width:820,height:466},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{
    if(m.type()==='error'&&/WebGL|THREE|shader|startup/i.test(m.text()))errors.push(m.text().slice(-300));
  });
  await page.addInitScript(()=>{
    const raf=window.requestAnimationFrame;
    window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
    let seed=66;
    Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  });
  await page.goto(url.href);
  // A plain visit opens on the map. Go on to the view from the air.
  await page.click('#startMap .qfAir');
  await page.waitForSelector('#startMap',{state:'detached',timeout:180000});
  await page.waitForFunction(()=>window.ride&&!document.querySelector('#load')||
    document.querySelector('#load.failed'),null,{timeout:180000});
  assert.equal(await page.locator('#load').count(),0,errors.join('\n'));
  assert.equal(await page.evaluate(()=>ride.quality),quality);
  const tick=n=>page.evaluate(n=>{for(let i=0;i<n;i++)ride.tick(.05)},n);
  const shorts=[];
  await page.setViewportSize({width:375,height:760});
  await page.click('#bPlaces');
  await page.click('#streetMode');
  assert.equal(await page.locator('#placeList button').count(),20);
  const starts=districts.flatMap(([, ,rows])=>rows.map(([key])=>key));
  assert.deepEqual(await page.locator('#streetList button').evaluateAll(rows=>
    rows.map(b=>b.dataset.start.slice(1))),starts);
  if(dir)await page.screenshot({path:join(dir,quality+'-picker.png')});
  await page.click('#areaMode');
  await page.click('#closePlaces');
  await page.setViewportSize({width:820,height:466});
  for(const id of [...starts,...Array.from({length:20},(_,i)=>i)]){
    const street=typeof id==='string',name=street?id:'pin'+id;
    await page.click('#bPlaces');
    if(street){
      await page.click('#streetMode');
      await page.click('[data-start="#'+id+'"]');
    }else await page.locator('#placeList button').nth(id).click();
    await tick(6);
    const {frame,x,z,h,mode,error,calls}=await page.evaluate(save=>{
      const {R,bike}=ride;
      ride.render();
      return {frame:save?R.domElement.toDataURL().split(',')[1]:null,
        x:bike.x,z:bike.z,h:bike.h,mode:ride.mode,error:R.getContext().getError(),calls:R.info.render.calls};
    },!!dir);
    assert.equal(mode,'ride',name);
    assert.deepEqual(errors,[]);
    assert.ok([x,z,h].every(Number.isFinite)&&!error&&calls>0,name);
    const target=street?id:({3:'maingate',4:'lakewalk',11:'metrob',12:'club',17:'mingduentry',19:'parkride'})[id];
    assert.equal(new URL(page.url()).hash,target?'#'+target:'',name);
    if(target){
      const p=rideStart('#'+target);
      assert.ok(Math.hypot(p.x-x,p.z-z)<5&&Math.abs(h-p.h)<.001,name);
    }
    if(id==='fuhuaride'){
      assert.equal(await page.locator('#street').textContent(),'Fuhua Road');
      assert.equal(await page.locator('#zone').textContent(),'Yingfu Road junction');
    }
    if(frame)writeFileSync(join(dir,quality+'-'+name+'.png'),Buffer.from(frame,'base64'));
    if(street)await nightFrame(page,quality,id);
    await page.keyboard.down('w');
    await tick(30);
    await page.keyboard.up('w');
    const [X,Z]=await page.evaluate(()=>[ride.bike.x,ride.bike.z]);
    const distance=Math.hypot(X-x,Z-z);
    console.log(quality,name,x.toFixed(1),z.toFixed(1),distance.toFixed(2));
    if(distance<.85)shorts.push(name);
    await page.keyboard.press('v');
    await tick(5);
  }
  assert.deepEqual(errors,[]);
  assert.deepEqual(shorts,[],'Blocked starts '+shorts.join(', '));
  // Check the player's shirt and dark trousers in the middle of the
  // follow camera. Even at the far boundary the foreground must retain
  // contrast, instead of washing out with the distant terrain.
  for(const [x,z,h] of [[-1272,1840,2.80],[-1261,1845,-.33],[-2078,-493,-1.83]]){
    const sample=await page.evaluate(([x,z,h])=>{
      ride.hop(x,z,h);
      ride.render();
      const {R,bike}=ride,gl=R.getContext();
      const w=Math.floor(gl.drawingBufferWidth*.16),b=Math.floor(gl.drawingBufferHeight*.28);
      const rgb=new Uint8Array(w*b*4);
      gl.readPixels(Math.floor(gl.drawingBufferWidth*.371),Math.floor(gl.drawingBufferHeight*.29),w,b,gl.RGBA,gl.UNSIGNED_BYTE,rgb);
      let dark=0,lit=0;
      for(let i=0;i<rgb.length;i+=4){
        if(rgb[i]+rgb[i+1]+rgb[i+2]<225)dark++;
        if(rgb[i]+rgb[i+1]+rgb[i+2]>270)lit++;
      }
      return {dark:dark/(w*b),lit:lit/(w*b),where:Math.hypot(x-bike.x,z-bike.z),
        mode:ride.mode,error:gl.getError()};
    },[x,z,h]);
    assert.equal(sample.mode,'ride');
    assert.ok(!sample.error&&sample.where<8&&sample.dark>.12&&sample.lit>.05,
      'Road boundary near '+x+', '+z+' '+JSON.stringify(sample));
  }
  assert.deepEqual(errors,[]);
  await page.close();
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    for(const mode of process.env.RIDE_QUALITY?[process.env.RIDE_QUALITY]:['compact','full'])
      await review(browser,mode);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
