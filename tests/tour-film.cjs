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
        paused:video.paused,controls:video.controls,autoplay:video.autoplay,inline:video.playsInline,
        error:video.error?.message,poster:poster.src,posterSize:[poster.naturalWidth,poster.naturalHeight]};
    });
    assert.ok(!meta.error,meta.error);
    assert.ok(meta.paused&&meta.controls&&meta.inline&&!meta.autoplay);
    assert.ok(Math.abs(meta.seconds-24)<.08);
    assert.equal(await page.locator('time[datetime="PT24S"]').innerText(),'00:24');
    for(const [w,h] of [meta.dimensions,meta.posterSize])
      assert.ok(w>=768&&Math.abs(w/h-16/9)<.01,`Unexpected dimensions ${w}×${h}`);
    assert.equal(meta.src,new URL('media/clifford-ride.mp4?v=pov',root).href);
    assert.equal(meta.poster,new URL('media/ride-pov.jpg',root).href);
    assert.equal(await page.locator('a[download]').evaluate(a=>a.href),meta.src);
    const links=await page.locator('nav a').evaluateAll(nodes=>nodes.map(a=>a.href));
    assert.deepEqual(links,['#ride18','#garden','dqu.html',''].map(path=>new URL(path,root).href));
    assert.equal(await page.locator('a[href="./layout.html"]').evaluate(a=>a.href),
      new URL('layout.html',root).href);
    const stops=page.locator('button[data-time]');
    const times=[0,4,6.667,9.333,12,18.667,21.333];
    const places=['祈福大道正门','祈福医院','缤纷世界天桥','学院路','绿怡花园18街2号','祈福湖','缤纷世界夜景'];
    assert.deepEqual(await stops.evaluateAll(nodes=>nodes.map(b=>Number(b.dataset.time))),times);
    for(let i=0;i<times.length;i++)assert.ok((await stops.nth(i).textContent()).includes(places[i]));
    for(const [width,height,i] of [[1366,860,4],[1024,768,2],[820,960,3],[540,850,1],
      [390,844,6],[375,700,5],[320,650,0]]){
      await page.setViewportSize({width,height});
      const button=stops.nth(i),target=times[i];
      await button.click();
      await page.waitForFunction(t=>{
        const film=document.querySelector('video');
        const current=document.querySelector('button[aria-current="time"]');
        return !film.paused&&!film.seeking&&film.currentTime>t+.1&&film.currentTime<t+2&&
          Number(current?.dataset.time)===t;
      },target);
      await page.locator('video').evaluate(v=>v.pause());
      assert.equal(await button.getAttribute('aria-current'),'time');
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    }
    assert.deepEqual(errors,[]);
    console.log('Film playback, chapter seeks and relative links passed.',meta);
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
