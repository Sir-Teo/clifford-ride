// Run with node tests/cruise_sweep.cjs [output.json], Playwright and Chromium. Start the game server first.
// Default URL http://127.0.0.1:8791/ can be overridden via RIDE_URL.
// Only the browser's local response is instrumented. No source file is changed.
const fs=require('fs');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   const gl=WebGL2RenderingContext.prototype;
   for(const fn of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced'])gl[fn]=()=>{};
   const raf=window.requestAnimationFrame;
   window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn);
   let seed=66;
   Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   window.recoveries=0;
  });
  await page.route('https://fonts.googleapis.com/**',r=>r.abort());
  await page.route('**/app.js',async route=>{
    const response=await route.fetch(),src=await response.text();
    const token='if(fails>2||blocked(bike.x,bike.z)){';
    assert.equal(src.split(token).length,2);
    await route.fulfill({response,body:src.replace(token,token+'window.recoveries++;')});
  });
  const url=process.env.RIDE_URL || 'http://127.0.0.1:8791/';
  await page.goto(url);
  await page.waitForFunction(()=>window.ride&&!document.getElementById('load'),null,{timeout:180000});
  const runs=[];
  for(let sweep=1;sweep<=3;sweep++){
   for(let i=0;i<19;i++){
    const row=await page.evaluate(({sweep,i})=>{
      const {bike:b,tick}=window.ride,btn=id=>document.getElementById(id);
      const step=()=>{tick(.05);tick(.05)};
      if(window.ride.mode==='ride'){btn('bMap').click();step()}
      btn('bPlaces').click();
      const entry=btn('placeList').children[i],name=entry.firstChild.textContent;
      entry.click();step();
      if(window.ride.mode!=='ride')throw Error('Failed to start at '+name);
      btn('bCruise').click();
      const startX=b.x,startZ=b.z,startDist=b.dist,roads=new Set(),firstRoad=b.on.r.i;
      let longest=0,still=0,off=0,max=0,jumps=0,first=null,firstOff=null,walk=0,farthest=0;
      window.recoveries=0;
      for(let t=0;t<1800;t++){
        const x=b.x,z=b.z,before=window.recoveries;
        tick(.05);
        const d=Math.hypot(b.x-x,b.z-z);
        if(d>1)jumps++;
        if(d>max)max=d;
        if(!first&&(d>1 || window.recoveries>before))first={sec:+((t+1)*.05).toFixed(2),x,z,road:b.on?.r.i,street:b.on?.r.n,step:d,reset:window.recoveries>before};
        if(!b.on||b.on.e>=.4){
          off++;
          if(!firstOff)firstOff={sec:+(t*.05).toFixed(2),x,z,road:b.on?.r.i,edge:b.on?.e};
        }
        if(d<.01){still++;longest=Math.max(longest,still)}else still=0;
        walk+=d;farthest=Math.max(farthest,Math.hypot(b.x-startX,b.z-startZ));
        roads.add(b.on?.r.i);
      }
      return {sweep,i,name,firstRoad,roads:[...roads],logged_m:b.dist-startDist,actual_m:walk,farthest_m:farthest,end_m:Math.hypot(b.x-startX,b.z-startZ),longest_still_s:longest*.05,off_s:off*.05,peak_step_m:max,jumps,reset:window.recoveries,first,firstOff,cruising:btn('bCruise').getAttribute('aria-pressed')};
    },{sweep,i});
    runs.push(row);
    console.log(sweep,i,row.name,row.jumps,row.reset,row.longest_still_s,row.off_s);
    if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(runs,null,1));
   }
  }
  assert.deepEqual(errors,[]);
  const flagged=runs.filter(r=>r.jumps || r.reset || r.off_s>0 || r.actual_m<25 || r.cruising!=='true');
  console.log('Runs',runs.length,'flagged',flagged.length);
  assert.deepEqual(flagged,[],'Review the flagged Cruise runs');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
