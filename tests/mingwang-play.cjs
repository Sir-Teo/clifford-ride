// With the project served at RIDE_URL (default http://127.0.0.1:8791/):
// CHROMIUM_PATH=/usr/bin/chromium node tests/mingwang-play.cjs [output-dir] [width]
// Capture the manual start and first steps.
// This checks simulation and camera motion, not real-time GPU throughput.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');

const folder=process.argv[2],width=Number(process.argv[3]??880),height=Math.round(width*9/16);
assert(Number.isInteger(width)&&width>=640&&width<=3840,'Choose a width from 640 to 3840');
if(folder)fs.mkdirSync(folder,{recursive:true});

async function play(page){
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,250))});
  await page.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:''}));
  page.setDefaultTimeout(430000);
  await page.addInitScript(capture=>{
    // Hold the game clock. Keep the environment map draws for visual runs,
    // then only submit the chosen frames to the software renderer.
    const gl=WebGL2RenderingContext.prototype;
    for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
      const draw=gl[name];
      gl[name]=function(...args){
        if(capture&&(window.drawing||!performance.getEntriesByName('built').length))draw.apply(this,args);
      };
    }
    const raf=window.requestAnimationFrame;
    window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn);
    let seed=66;
    Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  },!!folder);
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
  url.hash='mingwang';
  await page.goto(url.href);
  await page.waitForFunction(()=>!document.getElementById('load')||document.querySelector('#load.failed'));
  assert.equal(await page.locator('#load').count(),0,errors.join('\n')||'Boot failed');
  assert.deepEqual(errors,[]);

  const history=[];
  async function sample(label,frames){
    const {pose,stats,rows,png}=await page.evaluate(({frames,capture})=>{
      const {player,cam,look,tick,R}=ride;
      const q=cam.quaternion.clone(),rows=[];
      let steps=0,maxStep=0,maxTurn=0;
      while(steps<frames){
        const {x,z}=player;
        q.copy(cam.quaternion);
        tick(1/60);
        const distance=Math.hypot(player.x-x,player.z-z),angle=cam.quaternion.angleTo(q);
        maxStep=Math.max(maxStep,distance);
        maxTurn=Math.max(maxTurn,angle*60*180/Math.PI);
        if(capture)rows.push([player.x,player.z,player.h,look.y,player.v,distance,angle]);
        steps++;
      }
      let png;
      if(capture){
        window.drawing=true;
        R.shadowMap.needsUpdate=true;
        ride.render();
        png=R.domElement.toDataURL('image/png').split(',')[1];
        window.drawing=false;
      }
      return {pose:{x:player.x,z:player.z,v:player.v,h:player.h,pitch:look.y,mode:ride.mode},
        stats:{steps,maxStep,maxTurn},rows,png};
    },{frames,capture:!!folder});
    console.log(label,pose,stats);
    assert.equal(pose.mode,'ride');
    assert(stats.maxStep<=4.2/60+1e-7,label+' exceeded sprint speed');
    if(folder){
      history.push(...rows);
      fs.writeFileSync(path.join(folder,label+'.png'),Buffer.from(png,'base64'));
    }
    return pose;
  }
  const start=await sample('start',1);
  const end=await sample('parked',180);
  assert.deepEqual(end,start);
  assert.equal(end.v,0);

  // Turning changes the view heading. Strafing changes the direction
  // of the body while keeping that view. Use a fixed pixel drag at every size.
  await page.mouse.move(width*.62,height*.45);
  await page.mouse.down();
  await page.mouse.move(width*.62-110,height*.45+38,{steps:8});
  await page.mouse.up();
  const turn=await sample('turn',1);
  assert(Math.abs(turn.h-end.h)>.15&&Math.abs(turn.pitch-end.pitch)>.05,'camera drag ignored');
  const forward=(a,b)=>(b.x-a.x)*Math.sin(turn.h)-(b.z-a.z)*Math.cos(turn.h);
  const across=(a,b)=>(b.x-a.x)*Math.cos(turn.h)+(b.z-a.z)*Math.sin(turn.h);
  await page.keyboard.down('w');
  await page.keyboard.down('a');
  const step=await sample('diagonal',16);
  assert.equal(step.h,turn.h);
  assert(forward(turn,step)>.29&&across(turn,step)<-.29,'diagonal step ignored');
  assert(Math.abs(step.v-1.8)<.01,'walking speed');
  await page.keyboard.up('a');
  await page.keyboard.down('Shift');
  const run=await sample('manual',20);
  assert(forward(step,run)>1.25&&Math.abs(run.v-4.2)<.01,'running ignored');
  await page.keyboard.up('Shift');
  await page.keyboard.up('w');
  const still=await sample('stopped',2);
  assert.equal(still.v,0);
  assert.equal(still.x,run.x);
  assert.equal(still.z,run.z);
  await page.keyboard.down('s');
  const back=await sample('reverse',14);
  await page.keyboard.up('s');
  assert(forward(run,back)<-.38&&Math.abs(back.v-1.8)<.01,'backward walking ignored');
  if(folder)fs.writeFileSync(path.join(folder,'motion.json'),JSON.stringify(history));
  assert.deepEqual(errors,[]);
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
  try{
    await play(await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'}));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
