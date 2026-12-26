// With the project served at RIDE_URL (default http://127.0.0.1:8791/):
// CHROMIUM_PATH=/usr/bin/chromium node tests/mingwang-play.cjs [output-dir] [width]
// Optional captures include three consecutive bridge frames, 1/60 s apart.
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
  async function sample(label,frames,stopX){
    const {pose,stats,rows,png}=await page.evaluate(({frames,stopX,capture})=>{
      const {bike,cam,look,tick,R}=ride;
      const state=()=>document.getElementById('journey').dataset.state;
      const q=cam.quaternion.clone(),rows=[];
      let steps=0,maxStep=0,maxTurn=0;
      while(steps<frames&&state()==='riding'&&(stopX===undefined||bike.x>stopX)){
        const {x,z}=bike;
        q.copy(cam.quaternion);
        tick(1/60);
        const distance=Math.hypot(bike.x-x,bike.z-z),angle=cam.quaternion.angleTo(q);
        maxStep=Math.max(maxStep,distance);
        maxTurn=Math.max(maxTurn,angle*60*180/Math.PI);
        if(capture)rows.push([bike.x,bike.z,look.x,look.y,bike.v,distance,angle]);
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
      return {pose:{x:bike.x,z:bike.z,v:bike.v,h:bike.h,pan:look.x,state:state(),mode:ride.mode},
        stats:{steps,maxStep,maxTurn},rows,png};
    },{frames,stopX,capture:!!folder});
    console.log(label,pose,stats);
    assert.equal(pose.mode,'ride');
    // The 2.04 m/s guide advances 34 mm per frame. Catch sudden recovery
    // jumps and the old >100 degrees/s pan on the very first glance.
    assert(stats.maxStep<=.035,label+' jumped more than 35 mm');
    assert(stats.maxTurn<30,label+' turned faster than 30 degrees/s');
    if(folder){
      history.push(...rows);
      fs.writeFileSync(path.join(folder,label+'.png'),Buffer.from(png,'base64'));
    }
    return pose;
  }
  const start=await sample('approach',42*60);
  assert.equal(start.state,'riding');
  const bridge=await sample('bridge0',100*60,733);
  assert.equal(bridge.state,'riding');
  assert(Math.abs(bridge.x-733)<.035&&bridge.pan< -1.3,'missed the link over the drive');
  const b=await sample('bridge1',1),c=await sample('bridge2',1);
  assert(bridge.x>b.x&&b.x>c.x,'stalled at bridge');
  const end=await sample('gate',45*60);
  assert.equal(end.state,'arrived');
  assert.equal(end.v,0);
  if(folder)fs.writeFileSync(path.join(folder,'motion.json'),JSON.stringify(history));

  // Project the full 祈福名望天下 fascia into a narrow phone viewport.
  const corners=await page.evaluate(()=>{
    const cam=ride.cam.clone(false);
    cam.aspect=320/720;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    return [-1,1].flatMap(i=>[-1,1].map(j=>cam.position.clone()
      .set(665.1+i*10.73/2,34.71+j*2.49/2,-631.59).project(cam).toArray()));
  });
  for(const [x,y,z] of corners)assert(Math.abs(x)<1&&Math.abs(y)<1&&z>0&&z<1,'arrival sign clipped in portrait');

  // Take over with the real pointer and keyboard handlers after arrival.
  await page.mouse.move(width*.62,height*.45);
  await page.mouse.down();
  await page.mouse.move(width*.33,height*.57,{steps:8});
  await page.mouse.up();
  assert(Math.abs(await page.evaluate(()=>ride.look.x)-end.pan)>.15,'camera drag ignored');
  const advance=n=>page.evaluate(n=>{for(let i=0;i<n;i++)ride.tick(1/60)},n);
  await page.keyboard.down('w');
  await page.keyboard.down('a');
  await advance(21);
  await page.keyboard.up('a');
  await advance(115);
  await page.keyboard.up('w');
  const pedal=await sample('manual',0);
  assert(pedal.v>1&&Math.hypot(pedal.x-end.x,pedal.z-end.z)>.7,'pedalling ignored');
  assert(Math.abs(pedal.h-end.h)>.05,'steering ignored');
  await page.keyboard.down('s');
  await advance(28);
  await page.keyboard.up('s');
  assert(await page.evaluate(()=>ride.bike.v)<pedal.v*.65,'brake ignored');
  assert.deepEqual(errors,[]);
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
  try{
    await play(await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'}));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
