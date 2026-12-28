// Exercise desktop-mode iPad viewport changes in desktop WebKit. This is
// a regression check for the rendering budget, not a physical device test.
const assert=require('node:assert/strict');
const {webkit}=require('playwright');

(async()=>{
  const browser=await webkit.launch();
  try{
    const page=await browser.newPage({
      viewport:{width:820,height:1180},deviceScaleFactor:2,hasTouch:true,
      reducedMotion:'reduce',
      userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15'
    });
    const errors=[];
    page.setDefaultTimeout(90000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('crash',()=>errors.push('tab crashed'));
    await page.route('https://fonts.googleapis.com/**',r=>r.abort());
    await page.addInitScript(()=>{
      Object.defineProperty(navigator,'maxTouchPoints',{value:5});
      const request=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:request(f);
    });
    const root=process.env.RIDE_URL||'http://127.0.0.1:8792/';
    await page.goto(root+'?quality=full#no2');
    await page.waitForSelector('#load',{state:'detached'});
    assert.equal(await page.evaluate(()=>ride.quality),'compact');
    assert.equal(await page.isVisible('#quality'),false);
    await page.evaluate(()=>{
      const r=ride.R,resize=r.setDrawingBufferSize;
      window.allocations=0;
      r.setDrawingBufferSize=function(...a){window.allocations++;return resize.apply(r,a)};
    });
    async function render(){
      const [w,h,aspect,err]=await page.evaluate(()=>{
        ride.tick(.05);ride.render();
        const gl=ride.R.getContext();
        return [gl.drawingBufferWidth,gl.drawingBufferHeight,ride.cam.aspect,gl.getError()];
      });
      assert(w*h<=800000&&w*h>0);
      assert(Math.abs(w/h-aspect)<.005);
      assert.equal(err,0);
    }
    await render();
    for(const hash of ['#portico','#terrace','#garden']){
      await page.selectOption('#gardenFacing',hash);
      await render();
    }
    await page.evaluate(()=>{for(let i=0;i<10;i++)dispatchEvent(new Event('resize'))});
    await page.waitForTimeout(230);
    assert.equal(await page.evaluate(()=>window.allocations),0);
    for(const [width,height] of [[1180,820],[531,820],[820,1180]]){
      await page.setViewportSize({width,height});
      await page.waitForFunction(()=>Math.abs(ride.cam.aspect-innerWidth/innerHeight)<1e-5);
      await render();
    }
    assert.equal(await page.evaluate(()=>window.allocations),3);
    await page.tap('#bExplore');
    await page.waitForSelector('#mapPhoto');
    assert.equal(await page.textContent('#locName'),'Balcony · 学院路');
    await page.tap('#mapCycle');
    await page.waitForSelector('#bikeAim');
    await page.tap('#mapCycle');
    assert.deepEqual(errors,[]);
    console.log('Desktop-mode iPad profile, camera changes, rotation, split view and map ride passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
