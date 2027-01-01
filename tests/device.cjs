// Run against the static server with CHROMIUM_PATH=/usr/bin/chromium node tests/device.cjs
// WEBKIT=1 exercises the same ride through Playwright WebKit. Keep real GL
// allocations, draws and shader compilation, advancing the game clock by hand.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,webkit}=require('playwright');
const wk=!!process.env.WEBKIT;
const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
url.hash='no2';

async function run(browser){
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:3,
    isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
  page.setDefaultTimeout(180000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{
    if(m.type()==='error'&&/THREE|WebGL|shader|Ride startup/.test(m.text())&&!/context lost/i.test(m.text()))errors.push(m.text().slice(-500));
  });
  await page.route('https://fonts.googleapis.com/**',r=>r.abort());
  await page.addInitScript(({noHDR})=>{
    const raf=window.requestAnimationFrame;
    window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
    // Cumulative pixels, including scratch canvases. This is an allocation
    // guard for regressions, not a measurement of browser or GPU residency.
    const seen=new WeakSet(),ctx=HTMLCanvasElement.prototype.getContext;
    window.canvasBytes=0;
    HTMLCanvasElement.prototype.getContext=function(kind,...args){
      if(kind==='2d'&&!seen.has(this)){
        seen.add(this);
        window.canvasBytes+=4*this.width*this.height;
        if(window.canvasBytes>96*1024*1024)return null;
      }
      return ctx.call(this,kind,...args);
    };
    if(noHDR){
      const proto=WebGL2RenderingContext.prototype,get=proto.getExtension;
      proto.getExtension=function(n){return /color_buffer/.test(n)?null:get.call(this,n)};
    }
  },{noHDR:!!process.env.NO_HDR});
  async function loaded(){
    await page.waitForFunction(()=>!document.querySelector('#load')||document.querySelector('#load.failed'));
    assert.equal(await page.locator('#load').count(),0,errors.join('\n')||'Boot failed');
    assert.equal(await page.evaluate(()=>ride.quality),'compact');
    assert.deepEqual(errors,[]);
  }
  async function frame(name,steps=1){
    const info=await page.evaluate(({steps,save})=>{
      const {R,PO,bike}=ride;
      for(let i=0;i<steps;i++)ride.tick(.05);
      ride.render();
      const gl=R.getContext(),image=document.getElementById('view');
      const c=document.createElement('canvas');
      c.width=c.height=32;
      const pen=c.getContext('2d');
      pen.drawImage(image,0,0,32,32);
      const pixels=pen.getImageData(0,0,32,32).data;
      const levels=new Set(pixels.filter((_,i)=>i%4===1));
      return {quality:ride.quality,samples:PO.main.samples,bytes:window.canvasBytes,
        size:[image.width,image.height],colors:levels.size,error:gl.getError(),
        mode:ride.mode,heading:bike.h,
        x:bike.x,z:bike.z,speed:bike.v,triangles:R.info.render.triangles,
        png:save?image.toDataURL().split(',')[1]:null};
    },{steps,save:!!process.env.FRAMES});
    const {png,...summary}=info;
    console.log(name,JSON.stringify(summary));
    if(png)fs.writeFileSync(process.env.FRAMES+'/'+name+'.png',Buffer.from(png,'base64'));
    assert.equal(info.error,0);
    assert.ok(info.colors>20,'Blank 3D canvas');
    assert.equal(info.samples,0);
    assert.ok(info.size[0]*info.size[1]<=800000);
    assert.deepEqual(errors,[]);
    return info;
  }
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await loaded();
  await frame('gate');
  await page.setViewportSize({width:844,height:390});
  await page.waitForFunction(()=>ride.cam.aspect>1);
  await frame('balcony');
  await page.locator('#bLand').tap();
  const a=await frame('lane',3);
  assert.equal(a.mode,'ride');
  assert.equal(await page.locator('#journey,#bCruise,#guidedRides,#tip,#bLake,#bPlanner').count(),0);
  await page.keyboard.press('c');
  const b=await frame('parked',170);
  assert.equal(b.speed,0);
  assert.equal(b.heading,a.heading);
  assert.ok(Math.hypot(b.x-a.x,b.z-a.z)<.05,'Uncommanded motion');
  await page.keyboard.down('w');
  const rolling=await frame('rolling',35);
  await page.keyboard.up('w');
  assert.ok(rolling.x>b.x+1&&rolling.speed>1,'Forward walk ignored');
  await page.keyboard.down('a');
  const turn=await frame('turn',5);
  await page.keyboard.up('a');
  assert.equal(turn.heading,rolling.heading);
  assert.ok(Math.hypot(turn.x-rolling.x,turn.z-rolling.z)>.15,'Strafe ignored');
  await page.keyboard.down('ArrowLeft');
  assert.ok((await frame('look',5)).heading<turn.heading);
  await page.keyboard.up('ArrowLeft');
  assert.equal((await frame('stopped',1)).speed,0);
  await page.evaluate(()=>{ride.setTime(2);ride.setRain(true)});
  await frame('night',140);
  if(!wk){
    const route=new URL(page.url()).hash;
    await page.evaluate(()=>{
      const ext=ride.R.getContext().getExtension('WEBGL_lose_context');
      ext.loseContext();
    });
    const retry=page.locator('#retry'),compact=page.locator('#load a');
    await retry.waitFor();
    assert.equal(await retry.innerText(),'Try again');
    // A page already in compact offers only the reload.
    const light=new URL(page.url()).searchParams.get('quality')==='compact';
    assert.equal(await compact.isVisible(),!light);
    await Promise.all([page.waitForEvent('domcontentloaded'),(light?retry:compact).tap()]);
    const target=new URL(page.url());
    assert.equal(target.hash,route);
    assert.equal(target.searchParams.get('quality'),'compact');
    await loaded();
    await frame('recovered');
  }
  await page.close();
}

(async()=>{
  const browser=wk?await webkit.launch():await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{await run(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
