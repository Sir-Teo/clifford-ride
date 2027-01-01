// RIDE_URL may be an HTTP URL or the standalone file URL.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {mkdirSync,writeFileSync}=require('node:fs');
const {join}=require('node:path');

async function cross(browser,quality){
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
  url.searchParams.set('quality',quality);url.hash='lakepier';
  const page=await browser.newPage({viewport:{width:1032,height:600},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{
    if(m.type()==='error'&&/THREE|WebGL|shader|Ride startup/.test(m.text()))errors.push(m.text().slice(-300));
  });
  await page.addInitScript(()=>{
    const raf=window.requestAnimationFrame;
    window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
    let seed=66;
    Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  });
  await page.goto(url.href);
  await page.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:180000});
  const wet=quality==='compact';
  await page.evaluate(wet=>{if(wet){ride.setTime(2);ride.setRain(true)}},wet);

  const {pierStation,pierPoint,pierAxis,pierTip}=await import('../lake-pier.js');
  const {sprintSpeed}=await import('../third-person.js');
  const dir=process.env.RIDE_PROOF;
  if(dir)mkdirSync(dir,{recursive:true});
  async function advance(ticks,name,distance=Infinity){
    const sample=await page.evaluate(({ticks,save,distance,sprintSpeed})=>{
      const {player:b,R}=ride;
      const x=b.x,z=b.z;
      for(let i=0;i<ticks;i++){
        const left=distance-Math.hypot(b.x-x,b.z-z);
        if(left<.0001)break;
        ride.tick(Math.min(.05,left/sprintSpeed));
      }
      ride.render();
      return {quality:ride.quality,x:b.x,y:b.y,z:b.z,v:b.v,dist:b.dist,
        err:R.getContext().getError(),image:save?R.domElement.toDataURL().split(',')[1]:null};
    },{ticks,save:!!dir,distance,sprintSpeed});
    const {x,y,z,v,dist,err,image}=sample;
    assert.equal(err,0);
    assert.equal(sample.quality,quality);
    if(dir)writeFileSync(join(dir,quality+'-'+name+'.png'),Buffer.from(image,'base64'));
    const [s,t]=pierStation(x,z);
    if(name!=='start')assert.ok(Math.abs(y-19.1)<.005,name+' deck height');
    if(name!=='side')assert.ok(Math.abs(t+.84)<.01,name+' central aisle');
    return {s,t,v,dist,y};
  }
  // Stop each sample at its measured distance, allowing for the first
  // stride and acceleration. The tick counts cap travel time. The character
  // centre stops 28.5 cm short of each rail's centre line.
  const clearance=.285;
  await page.keyboard.down('Shift');
  await page.keyboard.down('w');
  let previous=-16.43;
  for(const [ticks,name,station] of [[0,'start',-16.43],[40,'arch',-8],[80,'deck',8.7],[92,'pier',28]]){
    const {s}=await advance(ticks,name,station-previous);
    previous=s;
    assert.ok(Math.abs(s-station)<.12,name+' station '+s);
  }
  const tip=await advance(80,'tip');
  assert.ok(Math.abs(tip.s-(pierTip-.13-clearance))<.005,JSON.stringify(tip));
  assert.ok(tip.v<1e-7);
  const stopped=await advance(28,'stopped');
  assert.ok(Math.abs(stopped.dist-tip.dist)<1e-7);
  await page.keyboard.up('Shift');
  await page.keyboard.up('w');
  await page.keyboard.down('s');
  assert.ok((await advance(60,'reverse')).s<38);
  await page.keyboard.up('s');
  await page.evaluate(([x,z])=>ride.hop(x,z,Math.PI/4),pierPoint(19,pierAxis));
  await page.keyboard.down('w');
  const side=await advance(100,'side');
  assert.ok(Math.abs(side.t-(pierAxis+2.4-clearance))<.005&&Math.abs(side.s-19)<.005,JSON.stringify(side));
  assert.ok(side.v<1e-7);
  await page.keyboard.up('w');
  // Approach the sagging net and the nearest arc of the south garden
  // head-on. The walker must stay on the accessible side in the rain.
  await page.keyboard.press('v');
  await page.evaluate(()=>{for(let i=0;i<60;i++)ride.tick(.05)});
  await page.click('#bPlaces');
  await page.click('#streetMode');
  await page.click('[data-start="#southcourt"]');
  await page.evaluate(()=>{for(let i=0;i<6;i++)ride.tick(.05)});
  for(const [z0,stop] of [[835.55,355.8-clearance],[837.42,261.28+8.74+clearance]]){
    if(stop<300)await page.evaluate(()=>{
      Object.assign(ride.player,{x:275,z:837.42,h:-Math.PI/2,v:0});
      for(let i=0;i<30;i++)ride.tick(.05);
    });
    await page.keyboard.down('w');
    const [x,z,v]=await page.evaluate(()=>{
      for(let i=0;i<340;i++)ride.tick(.05);
      const {x,z,v}=ride.player;
      return [x,z,v];
    });
    await page.keyboard.up('w');
    assert.ok(Math.abs(x-stop)<.08&&Math.abs(z-z0)<.1,'south bank stop '+[x,z,v]);
    assert.ok(Math.abs(v)<.01,'south bank speed '+v);
  }
  // Cross the narrow joint from path 713 and pass between the columns.
  const {lookoutPoint}=await import('../lake-lookout.js');
  for(const [a,b] of [[6.43,.25],[.25,6.43]]){
    const [x,z]=lookoutPoint(a,0),[X,Z]=lookoutPoint(b,0);
    await page.evaluate(start=>{
      Object.assign(ride.player,start);
      for(let i=0;i<18;i++)ride.tick(.05);
    },{x,z,h:Math.atan2(X-x,z-Z),v:0});
    await page.keyboard.down('w');
    const [distance,step,error]=await page.evaluate(([X,Z])=>{
      const {player,R}=ride;
      let step=0,distance=Infinity;
      for(let i=0;i<100&&distance>.22;i++){
        const y=player.y;
        ride.tick(.05);
        step=Math.max(step,Math.abs(y-player.y));
        distance=Math.hypot(player.x-X,player.z-Z);
      }
      ride.render();
      return [distance,step,R.getContext().getError()];
    },[X,Z]);
    await page.keyboard.up('w');
    assert.equal(error,0);
    assert.ok(distance<=.22&&step<.025,'lookout crossing '+[a,b,distance,step]);
  }
  assert.deepEqual(errors,[]);
  console.log(quality,wet?'rain at night':'daylight','arch, deck, end stop, reverse, side rail, net, garden and east lookout passed');
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{for(const quality of ['compact','full'])await cross(browser,quality)}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
