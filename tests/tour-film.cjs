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
    assert.ok(Math.abs(meta.seconds-48)<.08);
    assert.equal(await page.locator('time[datetime="PT48S"]').innerText(),'00:48');
    for(const [w,h] of [meta.dimensions,meta.posterSize])
      assert.ok(w>=768&&Math.abs(w/h-16/9)<.01,`Unexpected dimensions ${w}×${h}`);
    assert.equal(meta.src,new URL('media/clifford-ride.mp4?v=ride48',root).href);
    assert.equal(meta.poster,new URL('media/ride-pov.jpg?v=ride48',root).href);
    assert.equal(await page.locator('a[download]').evaluate(a=>a.href),meta.src);
    assert.equal(await page.locator('video a').evaluate(a=>a.href),meta.src);
    const speed=page.getByRole('group',{name:'Playback speed'});
    const rates=speed.getByRole('button');
    const player=page.locator('video');
    assert.deepEqual(await rates.allTextContents(),['1×','0.75×','0.5×']);
    async function checkRate(rate){
      await page.waitForFunction(value=>{
        const buttons=Array.from(document.querySelectorAll('button[data-rate]'));
        return buttons.every(b=>b.getAttribute('aria-pressed')===String(Number(b.dataset.rate)===value));
      },rate);
      assert.equal(await player.evaluate(v=>v.playbackRate),rate);
    }
    await checkRate(1);
    await rates.nth(2).press('Space');
    await checkRate(.5);
    await rates.nth(0).press('Enter');
    await checkRate(1);
    // Native controls also offer rates outside the three quick choices.
    await player.evaluate(v=>{v.playbackRate=1.25});
    await checkRate(1.25);
    assert.equal(await speed.locator('small').innerText(),'1.25×');
    await player.evaluate(v=>{v.playbackRate=.5});
    await checkRate(.5);
    assert(await speed.locator('small').isHidden());
    await rates.nth(1).click();
    await checkRate(.75);
    assert(await player.evaluate(v=>v.paused),'speed changes must not start playback');
    assert.equal(new URL(page.url()).searchParams.get('speed'),'0.75');
    assert.equal(await page.locator('#watchTime').innerText(),'1:04 at this speed');
    // Playback from zero could reach an early chapter before the timeout.
    // Require a completed seek near the target before checking playback.
    await page.locator('video').evaluate(v=>{
      v.addEventListener('seeked',()=>{v.lastSeek=v.currentTime});
    });
    const links=await page.locator('nav a').evaluateAll(nodes=>nodes.map(a=>a.href));
    assert.deepEqual(links,['#ride18','#garden','dqu.html',''].map(path=>new URL(path,root).href));
    assert.equal(await page.locator('a[href="./layout.html"]').evaluate(a=>a.href),
      new URL('layout.html',root).href);
    const stops=page.locator('button[data-time]');
    const times=[0,8,13.333,18.667,24,37.333,42.667];
    const places=['祈福大道正门','祈福医院','缤纷世界天桥','学院路','绿怡花园18街2号','祈福湖','缤纷世界夜景'];
    assert.deepEqual(await stops.evaluateAll(nodes=>nodes.map(b=>Number(b.dataset.time))),times);
    assert.deepEqual(await stops.locator('span').allTextContents(),
      ['0:00','0:08','0:13.33','0:18.67','0:24','0:37.33','0:42.67']);
    for(let i=0;i<times.length;i++)assert.ok((await stops.nth(i).textContent()).includes(places[i]));
    for(const [width,height,i] of [[1366,860,4],[1024,768,2],[820,960,3],[540,850,1],
      [390,844,6],[375,700,5],[320,650,0]]){
      await page.setViewportSize({width,height});
      const button=stops.nth(i),target=times[i];
      await page.locator('video').evaluate(v=>{v.lastSeek=undefined});
      await button.click();
      await page.waitForFunction(t=>{
        const film=document.querySelector('video');
        const current=document.querySelector('button[aria-current="time"]');
        return Math.abs(film.lastSeek-t)<.25&&!film.paused&&!film.seeking&&
          film.currentTime>t+.1&&film.currentTime<t+2&&
          Number(current?.dataset.time)===t;
      },target);
      await page.locator('video').evaluate(v=>v.pause());
      assert.equal(await button.getAttribute('aria-current'),'time');
      await checkRate(.75);
      const videoBox=await player.boundingBox(),speedBox=await speed.boundingBox();
      assert(speedBox.y>=videoBox.y+videoBox.height-1,'speed options below player');
      assert(speedBox.x>=0&&speedBox.x+speedBox.width<=width+1,'speed options fit viewport');
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    }
    for(const [query,file,link,seconds=12] of [['18','eighteenth-street','ride18',20],['9','ninth-street','ride9'],['haojing','haojing','haojing'],
      ['kornville','kornville','kornville'],['haiqing','haiqing','haiqing'],['yueming','yueming','yueming'],['shanquan','shanquan','shanquan'],
      ['hujing','hujing','hujing'],['fulin','fulin','bqu']]){
      const rate=query==='18'?.75:.5;
      const selector='tour.html?street='+query+'&speed='+rate;
      await page.locator('a[href="./'+selector+'"]').click();
      await page.waitForURL(new URL(selector,root).href);
      await page.waitForFunction(()=>document.querySelector('video')?.readyState>=1);
      await checkRate(rate);
      const extra=await player.evaluate(async v=>{
        const poster=new Image();poster.src=v.poster;await poster.decode();
        return [v.duration,v.currentSrc,v.videoWidth,v.videoHeight,poster.naturalWidth,poster.naturalHeight];
      });
      assert.ok(Math.abs(extra[0]-seconds)<.08);
      assert.equal(await page.locator('.index time').getAttribute('datetime'),'PT'+seconds+'S');
      assert.equal(await page.locator('.index time').innerText(),'00:'+seconds);
      if(query==='18'){
        assert.equal(await page.locator('#chapters').innerText(),'绿怡花园18街2号');
        assert.match(await page.locator('.street-note').innerText(),/9\.6 km\/h/);
      }
      assert.equal(await page.locator('#watchTime').innerText(),query==='18'?'0:27 at this speed':'0:24 at this speed');
      const version=query==='18'?'?v=garden20':'';
      assert.equal(extra[1],new URL('media/'+file+'.mp4'+version,root).href);
      assert.equal(await player.evaluate(v=>v.poster),new URL('media/'+file+'.jpg'+version,root).href);
      assert.deepEqual(extra.slice(2),[1280,720,1280,720]);
      assert.equal(await page.locator('a[download]').evaluate(a=>a.href),extra[1]);
      assert.equal(await page.locator('video a').evaluate(a=>a.href),extra[1]);
      assert.equal(await stops.count(),0);
      assert.equal(await page.locator('nav .primary').evaluate(a=>a.href),new URL('#'+link,root).href);
      assert.equal(await page.locator('.other-film[href="./tour.html?speed='+rate+'"]').count(),1);
      if(query==='haojing'){
        assert.match(await page.locator('#chapters').innerText(),/湖畔豪庭/);
        assert.equal(await page.locator('a[href="./layout.html#hupan"]').count(),1);
      }
      if(query==='haiqing'){
        assert.equal(await page.locator('#chapters').innerText(),'海晴居');
        assert.equal(await page.locator('a[href="./layout.html#haiqing"]').count(),1);
        assert.match(await page.locator('.street-note').innerText(),/8\.2 km\/h[\s\S]*0:07\.5[\s\S]*fountain/);
      }
      if(query==='fulin'){
        assert.equal(await page.locator('#chapters').innerText(),'B区 · 福临十一街');
        assert.equal(await page.locator('a[href="./layout.html#bqu"]').count(),1);
        assert.match(await page.locator('.street-note').innerText(),/7\.6 km\/h[\s\S]*stop[\s\S]*green/);
      }
      if(query==='hujing'){
        assert.equal(await page.locator('#chapters').innerText(),'湖景居');
        assert.equal(await page.locator('a[href="./layout.html#hujing"]').count(),1);
        assert.match(await page.locator('.street-note').innerText(),/7\.2 km\/h[\s\S]*balconies/);
      }
      if(query==='shanquan'){
        assert.equal(await page.locator('#chapters').innerText(),'山泉居');
        assert.equal(await page.locator('a[href="./layout.html#shanquan"]').count(),1);
        assert.match(await page.locator('.street-note').innerText(),/7\.6 km\/h[\s\S]*0:07\.5.*bridge/);
      }
      if(query==='yueming'){
        assert.equal(await page.locator('#chapters').innerText(),'月明轩');
        assert.equal(await page.locator('a[href="./layout.html#yueming"]').count(),1);
        assert.match(await page.locator('.street-note').innerText(),/west at 7\.92 km\/h.*right/);
      }
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await rates.nth(2).click();
      await checkRate(.5);
      await player.evaluate(v=>v.play());
      await page.waitForFunction(()=>document.querySelector('video').currentTime>.2);
      await player.evaluate(v=>v.pause());
    }
    await page.locator('#longer').click();
    await page.waitForURL(new URL('tour.html?cut=full&speed=0.5',root).href);
    await page.waitForFunction(()=>document.querySelector('video').readyState>=1);
    const long=await player.evaluate(v=>[v.duration,v.currentSrc]);
    assert.ok(Math.abs(long[0]-3616/24)<.08);
    assert.equal(await page.locator('#watchTime').innerText(),'5:01 at this speed');
    assert.equal(long[1],new URL('media/estate-tour.mp4?v=151b',root).href);
    assert.equal(await page.locator('a[download]').evaluate(a=>a.href),long[1]);
    assert.deepEqual(await stops.evaluateAll(nodes=>nodes.map(b=>Number(b.dataset.time))),
      [0,8,13.333,18.667,24,44,56,68,80,92,104,116,128,140,145.333]);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    for(const [chapter,seconds] of [[14,145.333],[12,128],[11,116],[10,104],[9,92],[8,80],[7,68],[6,56],[5,44],[4,24]]){
      await stops.nth(chapter).click();
      await page.waitForFunction(t=>{
        const v=document.querySelector('video');
        return !v.paused&&v.currentTime>=t&&v.currentTime<t+2;
      },seconds);
      await player.evaluate(v=>v.pause());
    }
    await page.goto(new URL('tour.html?cut=full&speed=0.75',root).href);
    await page.waitForFunction(()=>document.querySelector('video').readyState>=1);
    await checkRate(.75);
    assert.ok(await player.evaluate(v=>v.paused));
    assert.equal(await page.locator('#watchTime').innerText(),'3:21 at this speed');
    await stops.nth(4).click();
    await page.waitForFunction(()=>{
      const v=document.querySelector('video');
      return !v.paused&&v.currentTime>=24&&v.currentTime<26;
    });
    await checkRate(.75);
    assert.equal(new URL(page.url()).searchParams.get('chapter'),'18');
    await rates.first().click();
    await checkRate(1);
    assert.equal(new URL(page.url()).searchParams.get('speed'),null);
    for(const [chapter,time] of [['18',24],['hujing',116],['fulin',128]]){
      await page.goto(new URL('tour.html?cut=full&speed=0.75&chapter='+chapter,root).href);
      await page.waitForFunction(t=>{
        const v=document.querySelector('video');
        return v.readyState>=2&&!v.seeking&&Math.abs(v.currentTime-t)<.05;
      },time);
      assert.ok(await player.evaluate(v=>v.paused));
      assert.equal(await page.locator('button[aria-current=time]').getAttribute('data-place'),chapter);
      await checkRate(.75);
    }
    await page.goto(new URL('tour.html?street=shanquan&speed=-1',root).href);
    await page.waitForFunction(()=>document.querySelector('video').readyState>=1);
    await checkRate(1);
    assert.deepEqual(errors,[]);
    console.log('Film playback, speeds, chapter seeks and relative links passed.',meta);
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
