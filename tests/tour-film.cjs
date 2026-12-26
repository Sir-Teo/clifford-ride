// Exercise native playback and relative links at the published project path.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const root=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    const page=await browser.newPage({viewport:{width:1366,height:860}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
    const res=await page.goto(new URL('tour.html',root).href,{waitUntil:'domcontentloaded'});
    assert.equal(res.status(),200);
    await page.waitForFunction(()=>document.querySelector('video').readyState>=1||document.querySelector('video').error);
    const meta=await page.locator('video').evaluate(async video=>{
      const poster=new Image();
      poster.src=video.poster;
      await poster.decode();
      return {src:video.currentSrc,seconds:video.duration,dimensions:[video.videoWidth,video.videoHeight],
        paused:video.paused,error:video.error?.message,posterWidth:poster.naturalWidth};
    });
    assert.ok(!meta.error,meta.error);
    assert.ok(meta.paused&&Math.abs(meta.seconds-32)<.08);
    assert.deepEqual(meta.dimensions,[1280,720]);
    assert.ok(meta.posterWidth>=960);
    assert.equal(meta.src,new URL('media/clifford-ride.mp4',root).href);
    assert.equal(await page.locator('a[download]').evaluate(a=>a.href),meta.src);
    const links=await page.locator('nav a').evaluateAll(nodes=>nodes.map(a=>a.href));
    assert.deepEqual(links,['#garden','dqu.html',''].map(path=>new URL(path,root).href));
    const stops=page.locator('button[data-time]');
    assert.equal(await stops.count(),9);
    for(const [width,height,i] of [[1366,860,5],[390,844,8],[320,650,0]]){
      await page.setViewportSize({width,height});
      const button=stops.nth(i),target=Number(await button.getAttribute('data-time'));
      if(i===5)assert.match(await button.textContent(),/绿怡花园18街2号/);
      await button.click();
      await page.waitForFunction(t=>{
        const film=document.querySelector('video');
        return !film.paused&&!film.seeking&&film.currentTime>t+.1&&film.currentTime<t+2;
      },target);
      await page.locator('video').evaluate(v=>v.pause());
      assert.equal(await button.getAttribute('aria-current'),'time');
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    }
    assert.deepEqual(errors,[]);
    console.log('Film playback, chapter seeks and relative links passed.',meta);
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
