// Serve the repository, then set CHROMIUM_PATH and run node tests/photo-views.cjs.
// Exercise the public buttons and real WebGL draws with a fixed game clock.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const nightFrame=require('./night-frame.cjs');
const {writeFileSync}=require('node:fs');
const {join}=require('node:path');

async function run(browser,quality){
  const page=await browser.newPage({viewport:{width:600,height:800},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{
    if(m.type()==='error'&&/THREE|WebGL|shader|Ride startup/i.test(m.text()))errors.push(m.text().slice(-440));
  });
  await page.addInitScript(()=>{
    const raf=window.requestAnimationFrame;
    window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
  });
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
  url.searchParams.set('quality',quality);
  await page.goto(url.href);
  // A plain visit opens on the map. Go on to the view from the air.
  await page.click('#startMap .qfAir');
  await page.waitForSelector('#startMap',{state:'detached',timeout:180000});
  await page.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:180000});
  const select=page.locator('#gardenFacing');
  const render=async(label,n=5)=>{
    const result=await page.evaluate(([n,capture,sky])=>{
      for(let i=0;i<n;i++)ride.tick(.05);
      ride.render();
      const {cam,player,R,S}=ride;
      const sun=S.children.find(o=>o.isDirectionalLight);
      const blue=[];
      if(sky){
        const gl=R.getContext(),pixel=new Uint8Array(4);
        for(const fraction of [.93,.67]){
          gl.readPixels(Math.floor(gl.drawingBufferWidth*.5),Math.floor(gl.drawingBufferHeight*fraction),
            1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
          blue.push([...pixel.slice(0,3)]);
        }
      }
      return {mode:ride.mode,quality:ride.quality,x:player.x,z:player.z,v:player.v,blue,
        frame:capture?R.domElement.toDataURL():null,tri:R.info.render.triangles,
        fov:cam.fov,eye:cam.position.toArray(),light:sun.intensity,err:R.getContext().getError()};
    },[n,!!process.env.RIDE_PROOF,label==='laundry']);
    const {frame,...state}=result;
    console.log(label,JSON.stringify(state));
    if(frame)writeFileSync(join(process.env.RIDE_PROOF,quality+'-'+label+'.png'),Buffer.from(frame.split(',')[1],'base64'));
    assert.equal(state.quality,quality);
    assert.equal(state.err,0);
    assert.ok(state.tri>5000);
    assert.ok(state.eye.every(Number.isFinite));
    assert.deepEqual(errors,[]);
    return state;
  };
  await page.click('#bPlaces');
  await page.click('#photoViews');
  assert.equal(await select.inputValue(),'#lakeview');
  const lake=await render('lakeview');
  await nightFrame(page,quality,'lakeview');
  assert.ok(Math.abs(lake.eye[0]-280)<.01&&Math.abs(lake.eye[2]-739.6)<.01);
  const {landmarkViews,hongfuViews,jinshanViews,lakeViews,shoreViews,xueyuanViews,hongfuDetailViews,squareViews,villaViews,eastViews,westViews,hillViews,southViews}=await import('../photo-views.js');
  // The standalone file has no sibling ES modules. Use the same map
  // in Node so height checks also work without a local HTTP server.
  const W=await import('../world.js');
  W.setData(require('../data/world.json'));
  await page.setViewportSize({width:1024,height:600});
  for(const hash of Object.keys(landmarkViews)){
    await select.selectOption(hash);
    assert.equal(await select.inputValue(),hash);
    assert.equal(new URL(page.url()).hash,hash);
    const shot=await render(hash.slice(1));
    assert.equal(shot.mode,'air');
    if(hongfuViews[hash]||jinshanViews[hash]){
      const [x,y,z]=shot.eye;
      if(hash==='#guangtai')assert.ok(Math.abs(y-W.ground(x,z)-105)<.01);
      else if(hash==='#jinshanexit')assert.ok(Math.abs(y-W.tunnel.sample(960).y-2.24)<.01);
      else if(hash==='#grandtunnel'||hash==='#tunnelbend'){
        const q=W.tunnel.sample(hash==='#grandtunnel'?85:207);
        assert.ok(Math.hypot(x-q.x,y-q.y-1.65,z-q.z)<.01,hash+' tunnel eye');
      }else assert.ok(Math.abs(y-W.ground(x,z)-2.42)<.01,hash+' street eye');
    }
    await nightFrame(page,quality,hash.slice(1));
  }
  await page.setViewportSize({width:600,height:800});
  for(const label of ['hedgewalk','laundry','garden','terrace','pan18','street18','canopies','no2','portico','brickwalk','tortoise']){
    await select.selectOption('#'+label);
    assert.equal(await select.inputValue(),'#'+label);
    const shot=await render(label);
    await nightFrame(page,quality,label);
    assert.equal(shot.mode,'air');
    if(label==='pan18')assert.ok(await page.isVisible('#panControls'));
    if(label==='laundry'){
      assert.ok(shot.light>lake.light);
      const [top,horizon]=shot.blue;
      assert.ok(top[2]>top[1]+45&&top[1]>top[0]+24,'blue above the courtyard');
      assert.ok(horizon[1]>top[1]+16,'paler band above the roof');
    }
    if(label==='garden'||label==='tortoise')assert.ok(shot.fov>45);
  }
  await page.setViewportSize({width:1000,height:600});
  await render('plaza');
  await page.click('#gardenRide');
  const start=await render('parkride');
  assert.equal(start.mode,'ride');
  assert.ok(Math.abs(start.x-114.48)<.05);
  assert.ok(Math.abs(start.z+525.7)<.05);
  assert.ok(start.light>lake.light);
  await page.keyboard.down('Shift');
  await page.keyboard.down('w');
  const passing=await render('approach',50);
  assert.ok(passing.z> -513&&passing.z< -501);
  const out=await render('past',60);
  await page.keyboard.up('w');
  await page.keyboard.up('Shift');
  assert.ok(out.z> -494&&Math.abs(out.x-start.x)<.15);
  assert.ok(out.v>1);
  // Turn through the grove to the plaza using only the running and camera controls.
  const {parkRoute}=await import('../park-walk.js');
  const maxError=await page.evaluate(points=>{
    const {player:b,key}=ride,dist=j=>Math.hypot(b.x-points[j][0],b.z-points[j][1]);
    let max=0,i=points.findIndex(([,z])=>z>b.z-2);
    for(let k=0;k<1640&&b.z< -264;k++){
      while(i<points.length-1&&dist(i+1)<dist(i))i++;
      max=Math.max(max,dist(i));
      const [x,z]=points[Math.min(i+3,points.length-1)];
      const angle=Math.atan2(x-b.x,b.z-z)-b.h;
      const err=Math.atan2(Math.sin(angle),Math.cos(angle));
      key.arrowright=err>.047;
      key.arrowleft=err<-.047;
      key.w=key.shift=true;
      ride.tick(.05);
    }
    key.arrowright=key.arrowleft=key.w=key.shift=false;
    return max;
  },[...parkRoute,[120.49,-270],[120.49,-267],[120.49,-264]]);
  const medallion=await render('medallion',0);
  assert.ok(medallion.z> -267&&medallion.z< -252);
  assert.ok(maxError<1.7,'garden route '+maxError);
  await page.keyboard.press('v');
  await render('map',60);
  await page.click('#bPlaces');
  await page.click('#photoViews');
  await render('again');
  await page.click('#gardenMap');
  const map=await render('exit',60);
  assert.ok(map.eye[1]>500&&map.light>lake.light);
  assert.equal(await page.isVisible('#gardenStop'),false);
  assert.deepEqual(errors,[]);
  await page.click('#bPlaces');
  await page.locator('#placeList button').filter({hasText:'千色园'}).click();
  const placed=await render('qianse',60);
  assert.equal(placed.mode,'ride');
  assert.ok(Math.hypot(placed.x-start.x,placed.z-start.z)<.05);
  await page.keyboard.press('v');
  await render('map-return',60);
  await page.click('#bPlaces');
  await page.click('#photoViews');
  const {lakeRoute}=await import('../lake-walk.js');
  await select.selectOption('#brickwalk');
  await page.click('#gardenRide');
  const bricks=await render('brickride');
  assert.equal(bricks.mode,'ride');
  assert.ok(Math.hypot(bricks.x-120.03,bricks.z+336)<.05);
  await page.keyboard.press('v');
  await render('garden-return',60);
  await page.click('#bPlaces');
  await page.click('#photoViews');
  await select.selectOption('#lakeview');
  await render('westlawn');
  await page.click('#gardenRide');
  const dock=await render('lakewalk');
  assert.equal(dock.mode,'ride');
  assert.ok(Math.hypot(dock.x-275.79,dock.z-738.91)<.1);
  // Use only the run and camera controls to follow the path to
  // the existing southern loop. Track distance to its centre at every tick.
  let index=72;
  for(const [stop,name] of [[91,'lookout'],[111,'westplaza'],[142,'southbend'],[lakeRoute.length-2,'southloop']]){
    const result=await page.evaluate(({points,i,stop})=>{
      const {player:b,key}=ride,dist=j=>Math.hypot(b.x-points[j][0],b.z-points[j][1]);
      let max=0;
      for(let n=0;i<stop&&n<400;n++){
        while(i<points.length-1&&dist(i+1)<dist(i))i++;
        max=Math.max(max,dist(i));
        const [x,z]=points[Math.min(i+3,points.length-1)];
        const angle=Math.atan2(x-b.x,b.z-z)-b.h;
        const err=Math.atan2(Math.sin(angle),Math.cos(angle));
        key.arrowright=err>.047;
        key.arrowleft=err<-.047;
        key.w=key.shift=true;
        ride.tick(.05);
      }
      key.arrowright=key.arrowleft=key.w=key.shift=false;
      return {i,max};
    },{points:lakeRoute,i:index,stop});
    index=result.i;
    console.log('tracking',JSON.stringify(result));
    assert.ok(index>=stop&&result.max<1.34,name);
    await render(name,0);
  }
  await page.keyboard.press('v');
  await render('overview',60);
  const {groundStart}=await import('../campus-grounds.js');
  const {rideStart}=await import('../ride-starts.js');
  for(const [hash,[,,start]] of Object.entries({...lakeViews,...shoreViews,...xueyuanViews,...hongfuDetailViews,...squareViews,...villaViews,...eastViews,...westViews,...hillViews,...southViews})){
    await page.click('#bPlaces');
    await page.click('#photoViews');
    await select.selectOption(hash);
    await page.click('#gardenRide');
    const expected=groundStart(start)||rideStart(start);
    const entry=await render('ride-'+hash.slice(1));
    assert.equal(entry.mode,'ride');
    // The road placement pass may move a street start sideways into
    // the open lane, including the approach outside the kindergarten.
    const clearance=shoreViews[hash]&&start!=='#playride'?1.65:.12;
    assert.ok(Math.hypot(entry.x-expected.x,entry.z-expected.z)<clearance,hash+' to '+start);
    await page.keyboard.press('v');
    await page.evaluate(()=>{for(let i=0;i<60;i++)ride.tick(.05)});
  }
  await page.close();
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{await run(browser,process.env.RIDE_QUALITY||'compact')}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
