// Optional macOS WebKit measurement. Run alone so the per-launch processes
// can be identified. Each sample uses a new browser and uncached document.
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const {webkit,devices}=require('playwright');
const tour=!!process.env.RIDE_TOUR;
const sites=[process.env.RIDE_URL||'http://127.0.0.1:8792/',process.env.BASELINE_URL].filter(Boolean);
const ps=()=>execFileSync('ps',['-axo','pid,comm'],{encoding:'utf8'}).trim().split('\n')
  .filter(line=>line.includes('webkit-')&&/\.WebContent|\.GPU/.test(line))
  .map(line=>line.trim().split(/\s+/));

// Two passes over the same eleven stops make it easier to spot retained
// temporary textures and repeated geometry uploads as the user explores.
async function revisit(page){
  const {rideStart}=await import('../ride-starts.js');
  const stops=['ride18','maingate','lakewalk','wonderland','office','hospital','fuyi',
    'yihu','parkride','fuhuaride','jinshan'].map(name=>rideStart('#'+name));
  assert(stops.every(Boolean),'Missing ride bookmark');
  const passes=[];
  for(let lap=0;lap<2;lap++){
    for(const stop of stops){
      const result=await page.evaluate(({x,z,h})=>{
        ride.hop(x,z,h);
        ride.render();
        const gl=ride.R.getContext();
        return [gl.isContextLost(),gl.getError(),ride.R.info.render.triangles>0];
      },stop);
      assert.deepEqual(result,[false,0,true]);
    }
    passes.push(await page.evaluate(()=>({...ride.R.info.memory})));
  }
  assert.deepEqual(passes[1],passes[0],'Geometry or texture counts changed on the second lap');
  return passes;
}

async function sample(site,pose){
  const old=new Set(ps().map(([pid])=>pid));
  const browser=await webkit.launch();
  try{
    const page=await browser.newPage({...devices['iPhone 14'],reducedMotion:'reduce'});
    page.setDefaultTimeout(120000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('crash',()=>errors.push('tab crashed'));
    await page.route('https://fonts.googleapis.com/**',r=>r.abort());
    await page.addInitScript(()=>{
      // Keep the first real frame, including shadows and postprocessing.
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
    });
    const url=new URL(pose,site);
    await page.goto(url.href);
    await page.waitForSelector('#load',{state:'detached'});
    const info=await page.evaluate(()=>{
      const ride=window.ride;
      return {mode:ride?.mode||'map',quality:ride?.quality,programs:ride?.R.info.programs.length,
        glError:ride?.R.getContext().getError()};
    });
    if(pose){
      assert.equal(info.quality,'compact');
      assert.equal(info.mode,(tour||pose.endsWith('parkride'))?'ride':'air');
      assert.equal(info.glError,0);
    }else if(site===sites[0])assert.equal(info.mode,'map');
    if(tour)info.passes=await revisit(page);
    await page.waitForTimeout(380);
    const memory={};
    for(const [pid,command] of ps()){
      if(old.has(pid))continue;
      const kind=command.includes('.WebContent')?'WebContent':'GPU';
      assert(!memory[kind],'More than one new '+kind+' process. Run this check alone.');
      const output=execFileSync('/usr/bin/footprint',['-p',pid],{encoding:'utf8'});
      const peak=output.match(/phys_footprint_peak:\s+([^\n]+)/)?.[1].trim();
      assert(peak,'Missing peak for '+kind);
      memory[kind]=peak;
    }
    assert(memory.WebContent,'Could not identify a new WebKit web process');
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({url:url.href,...info,peak:memory}));
  }finally{await browser.close()}
}

(async()=>{
  assert.equal(process.platform,'darwin','This optional check uses macOS footprint');
  for(const pose of tour?['?quality=compact#ride18']:['','?quality=compact#no2','?quality=compact#parkride'])
    for(const site of sites)await sample(site,pose);
})().catch(e=>{console.error(e);process.exitCode=1});
