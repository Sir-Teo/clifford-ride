// Test the local comparison after tools/pan-review.py. Use a browser with AVC playback.
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

// Check the actual daylight render independently of the encoded comparison.
// Use fractions of the phone frame so the test also works at compact resolution.
async function checkPanLight(page){
  await page.setViewportSize({width:720,height:1280});
  await page.waitForFunction(()=>ride.cam.aspect===innerWidth/innerHeight);
  const levels=await page.evaluate(()=>{
    const slider=document.querySelector('#panTime'),gl=ride.R.getContext();
    const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
    const patch=(x,y)=>{
      const a=Math.round(50*w/720),b=Math.round(50*h/1280);
      const pixels=new Uint8Array(a*b*4);
      gl.readPixels(Math.round(x*w/720),h-Math.round(y*h/1280)-b,a,b,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
      let sum=0;
      for(let i=0;i<pixels.length;i+=4)sum+=pixels[i]+2*pixels[i+1]+pixels[i+2];
      return sum/pixels.length;
    };
    const seek=frame=>{
      slider.valueAsNumber=frame/29;
      slider.dispatchEvent(new Event('input'));
      for(let i=0;i<4;i++)ride.tick(.05);
      ride.render();
    };
    seek(109);
    const road=patch(525,1054);
    seek(217);
    return {road,lit:patch(526,1115),shadow:patch(215,1195)};
  });
  assert.ok(levels.lit>levels.road+26,'shade beside the two covers '+JSON.stringify(levels));
  assert.ok(levels.lit>levels.shadow+26,'photographer on the sunlit strip '+JSON.stringify(levels));
}

async function review(browser,width,height){
  const touch=width<900;
  const page=await browser.newPage({offline:true,viewport:{width,height},hasTouch:touch});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  await page.goto(pathToFileURL(resolve('dist/18th-street/index.html')).href);
  await page.waitForFunction(()=>document.querySelector('video').readyState>=2);
  const video=page.locator('video');
  const size=await video.evaluate(v=>[v.videoWidth,v.videoHeight,Math.round(v.duration*29)]);
  assert.deepEqual(size,[1440,1280,253]);
  async function layout(key){
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.equal(await page.getAttribute('#open','href'),'../clifford-offline.html#'+key);
    assert.equal(await page.getAttribute('#gallery','href'),'../views/index.html#'+key);
  }
  const all=await page.isVisible('#places');
  const photos=all?[
    ['lakeview',959],['hedgewalk',959],['laundry',959],['tortoise',959],['brickwalk',959],
    ['garden',720],['no2',1280]
  ]:[];
  async function choose(key){
    if(all)await page.selectOption('#place',key);
    else await page.click('[data-view="'+key+'"]');
    await page.waitForSelector('#open[href$="#'+key+'"]',{state:'attached'});
  }
  if(all){
    assert.equal(await page.locator('#place option').count(),10);
    await layout('lakeview');
    await page.click('#prev');
    await page.waitForSelector('#open[href$="#terrace"]');
    await layout('terrace');
    await page.click('#next');
    await page.waitForSelector('#open[href$="#lakeview"]');
    await layout('lakeview');
    if(!touch){
      await page.keyboard.press('ArrowRight');
      await page.waitForSelector('#open[href$="#hedgewalk"]');
      await layout('hedgewalk');
    }
    await choose('pan18');
  }
  await layout('pan18');
  await page.click('#play');
  await page.waitForFunction(()=>document.querySelector('video').currentTime>.2);
  await page.click('#play');
  await page.click('[data-frame="109"]');
  await page.click('[data-step="1"]');
  await page.waitForFunction(()=>!document.querySelector('video').seeking);
  assert.equal(await page.textContent('#counter'),'111 / 253');
  assert.equal(await video.evaluate(v=>Math.floor(v.currentTime*29)),110);
  for(const [key,w] of [...photos,['portico',720],['terrace',1280]]){
    await choose(key);
    await page.waitForFunction(([key,w])=>['render','original'].every(id=>{
      const img=document.getElementById(id);
      return img.complete&&img.naturalWidth===w&&img.naturalHeight===(w===1280?720:1280)&&
        img.src.endsWith('/'+key+(id==='render'?'.png':'.jpg'));
    }),[key,w]);
    await layout(key);
    for(const n of [0,100,50]){
      await page.click('[data-divide="'+n+'"]');
      assert.equal(await page.inputValue('#split'),String(n));
      assert.equal(await page.isVisible('#rule'),n===50);
    }
    const slider=page.locator('#split');
    await slider.scrollIntoViewIfNeeded();
    const {x,y,width:w1,height:h}=await slider.boundingBox();
    if(touch)await page.touchscreen.tap(x+w1*.3,y+h*.5);
    else await slider.click({position:{x:w1*.3,y:h*.5}});
    assert.ok(Math.abs(30-Number(await slider.inputValue()))<4);
  }
  if(width===1280){
    // An offline viewpoint switch must not strand Back on the original
    // panorama bookmark or force another load of the standalone game.
    await page.addInitScript(()=>{
      const raf=window.requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
    });
    const reviewURL=page.url();
    await page.click('#open');
    await page.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:180000});
    assert.equal(await page.inputValue('#gardenFacing'),'#terrace');
    await page.selectOption('#gardenFacing','#pan18');
    assert.equal(new URL(page.url()).hash,'#pan18');
    await checkPanLight(page);
    await page.setViewportSize({width,height});
    await page.click('#gardenRide');
    assert.equal(new URL(page.url()).hash,'#ride18');
    assert.equal(await page.evaluate(()=>{
      for(let i=0;i<5;i++)ride.tick(.05);
      return ride.mode;
    }),'ride');
    await page.goBack();
    await page.waitForSelector('#play',{state:'attached'});
    assert.equal(page.url(),reviewURL);
    await layout('terrace');
    if(await page.isVisible('#gallery')){
      await page.click('#gallery');
      await page.waitForSelector('#first[src$="full-terrace.png"]');
      assert.ok((await page.getAttribute('#open','href')).endsWith('#terrace'));
    }
  }
  assert.deepEqual(errors,[]);
  console.log('Local comparison passed',width,height);
  await page.close();
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    for(const [width,height] of [[1280,800],[390,844],[320,700],[844,390]])
      await review(browser,width,height);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
