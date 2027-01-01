// RIDE_URL may be an HTTP URL or the standalone file URL.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {mkdirSync,writeFileSync}=require('node:fs');
const {join}=require('node:path');

async function school(browser,quality){
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
  url.searchParams.set('quality',quality);url.hash='kindergate';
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
  const dir=process.env.RIDE_PROOF;
  if(dir)mkdirSync(dir,{recursive:true});
  // Predict unobstructed travel independently of the collision solver.
  // Keep the first-stride ramp across ticks and held-key stage boundaries.
  const {locomotion}=await import('../third-person.js');
  const pace=locomotion();
  async function stage(name,target,turn=false){
    if(!target)pace.reset();
    const strides=target?Array.from({length:330},()=>-pace.move(0,0,1,false,.05).dz*.05):[];
    const sample=await page.evaluate(({target,turn,save,strides})=>{
      const {player:b,R}=ride;
      const steer=(key,held)=>{
        if(!!ride.key[key.toLowerCase()]!==held)window.dispatchEvent(new KeyboardEvent(
          held?'keydown':'keyup',{key,code:key}));
      };
      // Keep W held and turn through the gate before aiming at the
      // opening between the playhouse and the toddler slide.
      let blocked=0;
      for(let i=0;i<strides.length&&b.x<target;i++){
        const {x,z,h}=b;
        if(turn){
          const aim=x<692.85?1.0417:x<695.5?2.14:
            Math.PI/2+Math.atan2(712.83+(x+2.25-699.48)*.18-z,2.25);
          const err=aim-h;
          steer('ArrowRight',err>.047);
          steer('ArrowLeft',err<-.047);
        }
        ride.tick(.05);
        // Detect even a brief slide along a jamb or a collision with a car.
        const stride=strides[i];
        const dx=b.x-x-Math.sin(b.h)*stride,dz=b.z-z+Math.cos(b.h)*stride;
        blocked=Math.max(blocked,Math.hypot(dx,dz));
      }
      steer('ArrowLeft',false);steer('ArrowRight',false);
      ride.render();
      return {quality:ride.quality,x:b.x,y:b.y,z:b.z,h:b.h,v:b.v,blocked,
        err:R.getContext().getError(),image:save?R.domElement.toDataURL().split(',')[1]:null};
    },{target,turn,save:!!dir,strides});
    if(dir)writeFileSync(join(dir,quality+'-'+name+'.png'),Buffer.from(sample.image,'base64'));
    assert.equal(sample.err,0);
    assert.equal(sample.quality,quality);
    assert.ok(sample.blocked<.00001,name+' obstructed at '+[sample.x,sample.z]);
    if(target)assert.ok(sample.x>=target&&sample.x<target+sample.v*.05+.00001&&sample.v>1.6,name+' progress');
    return sample;
  }

  const gate=await stage('kindergate',0);
  // safeStart can shift the walker 1.25 m sideways in the approach lane.
  assert.ok(Math.hypot(gate.x-686.55,gate.z-713.43)<1.32);
  assert.ok(Math.abs(gate.h-1.0417)<.01);
  await page.keyboard.down('w');
  const court=await stage('from-gate',699.48,true);
  assert.ok(Math.abs(court.z-712.83)<.45&&Math.abs(court.h-1.7574)<.17,'bend through court');
  const door=await stage('from-gate-door',727,true);
  assert.ok(Math.abs(door.z-717)<1.21,'entered school portico');
  await page.keyboard.up('w');

  // Enter the other walk from Places, without setting player coordinates.
  await page.keyboard.press('v');
  await page.evaluate(()=>{for(let i=0;i<60;i++)ride.tick(.05)});
  await page.click('#bPlaces');
  await page.click('#streetMode');
  await page.click('[data-start="#playride"]');
  await page.evaluate(()=>{for(let i=0;i<6;i++)ride.tick(.05)});
  const play=await stage('playride',0);
  assert.ok(Math.hypot(play.x-699.48,play.z-712.83)<.02&&Math.abs(play.h-1.7574)<.001);
  await page.keyboard.down('w');
  const canopy=await stage('court-canopy',721);
  assert.ok(Math.abs(canopy.z-717)<.21);
  const straight=await stage('court-door',727);
  assert.ok(Math.abs(straight.z-718.04)<.12);
  await page.keyboard.up('w');
  // Cross the villa garden path, over the apron to the edge of the lane.
  await page.keyboard.press('v');
  await page.evaluate(()=>{for(let i=0;i<60;i++)ride.tick(.05)});
  await page.click('#bPlaces');
  await page.click('#streetMode');
  await page.click('[data-start="#hupangap"]');
  await page.evaluate(()=>{for(let i=0;i<6;i++)ride.tick(.05)});
  const gap=await stage('crossing',0);
  assert.ok(Math.hypot(gap.x-143,gap.z-607.7)<.01);
  await page.keyboard.down('w');
  const apron=await stage('crossing-exit',161.7);
  assert.ok(Math.abs(apron.z-gap.z)<.015);
  await page.keyboard.up('w');
  assert.deepEqual(errors,[]);
  console.log(quality,'gate, court bend, portico, straight run and Hupan path passed');
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{for(const quality of ['compact','full'])await school(browser,quality)}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
