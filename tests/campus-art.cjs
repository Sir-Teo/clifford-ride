// Integrate the bilingual photo directory, walking starts and camera with
// a real WebGL context. Run against the source server or the Pages build.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const apple=!!process.env.WEBKIT,quality=process.env.QUALITY||'compact',shots=process.env.SHOTS;
(async()=>{
  const browser=await (apple?webkit:chromium).launch(apple?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:apple?{width:375,height:812}:{width:1200,height:740},
      reducedMotion:'reduce',hasTouch:apple,acceptDownloads:true});
    p.setDefaultTimeout(55000);
    const failures=[];
    p.on('pageerror',e=>failures.push(e.message));
    p.on('response',r=>{if(r.url().includes('/tex/campus-')&&!r.ok())failures.push(r.url())});
    p.on('console',m=>{if(m.type()==='error'&&/shader|WebGL|THREE/.test(m.text()))failures.push(m.text().slice(0,150))});
    await p.addInitScript(()=>{
      const request=requestAnimationFrame;
      window.requestAnimationFrame=fn=>fn.name==='frame'?0:request(fn);
    });
    const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
    url.searchParams.set('quality',quality);
    url.hash='xueyuan/canopy';
    await p.goto(url.href,{waitUntil:'domcontentloaded'});
    await p.waitForSelector('#load',{state:'detached',timeout:120000});
    const tick=async(n=12)=>p.evaluate(n=>{
      for(let i=0;i<n;i++)ride.tick(.05);
      ride.render();
      const {player:b,cam,R}=ride;
      return {x:b.x,z:b.z,h:b.h,y:cam.position.y-b.y,zoom:cam.zoom,fov:cam.fov,aspect:cam.aspect,err:R.getContext().getError()};
    },n);
    const snap=async name=>{
      if(!shots)return;
      fs.mkdirSync(shots,{recursive:true});
      await p.screenshot({path:shots+'/'+(apple?'phone':quality)+'-'+name+'.jpg',quality:91});
    };
    const first=await tick(59);
    assert.ok(Math.abs(first.z+532.65)<.2);
    assert.equal(first.err,0);
    await p.evaluate(()=>{ride.veh.length=0});
    await p.click('#campusButton');
    const checkTab=async id=>{
      assert.equal(await p.getAttribute('#'+id,'aria-pressed'),'true');
      const preview=await p.evaluate(async()=>{
        const tiles=Array.from(document.querySelectorAll('#campusList button'));
        const img=new Image(),still=tiles[0].firstChild;
        img.src=getComputedStyle(still).backgroundImage.split('"')[1];
        await img.decode();
        return [img.width,img.height,tiles.every(b=>b.scrollHeight<=b.clientHeight+2&&b.firstChild.offsetHeight>60),
          new Set(tiles.map(b=>b.firstChild.style.backgroundPosition)).size];
      });
      const ids=await p.locator('#campusList button').evaluateAll(bs=>bs.map(b=>b.dataset.site));
      assert.deepEqual(preview,[1280,144*Math.ceil(ids.length/5),true,ids.length]);
      return ids;
    };
    const streets=await checkTab('xueyuan');
    assert.equal(streets.length,20);
    await snap('street-guide');
    await p.click('#showcase');
    const showcase=await checkTab('showcase');
    assert.equal(showcase.length,15);
    await snap('open-day');
    for(const s of showcase){
      await p.click('[data-site="'+s+'"]');
      const here=await tick();
      assert.equal(here.err,0);
      assert.equal(new URL(p.url()).hash,'#showcase/'+s);
      assert.ok((await p.innerText('#street')).includes(s));
      await snap('showcase-'+s);
      await p.keyboard.down('w');
      const forward=await tick(6);
      await p.keyboard.up('w');
      assert.ok(Math.abs(forward.x-here.x)>.48&&Math.abs(forward.z-here.z)<.03,'centre aisle '+s);
      await p.click('#campusButton');
      assert.equal(await p.getAttribute('#showcase','aria-pressed'),'true');
      assert.ok(await p.locator('[data-site="'+s+'"]').evaluate(b=>b.classList.contains('related')));
    }
    for(const key of ['indoors','grounds']){
      await p.click('#'+key);
      await checkTab(key);
      await snap(key+'-guide');
    }
    await p.click('#xueyuan');
    let z=-600;
    for(const s of streets){
      await p.click('[data-site="'+s+'"]');
      const a=await tick();
      assert.equal(a.err,0);
      assert.equal(new URL(p.url()).hash,'#xueyuan/'+s);
      assert.ok(a.z>z&&Math.abs(a.x-(239.1-.00216*a.z))>5.9,s);
      z=a.z;
      await snap(s);
      const movement=await p.evaluate(()=>{
        const {player:b,key,tick}=ride,{x,z}=b;
        key.w=1;for(let i=0;i<6;i++)tick(.05);key.w=0;
        const first=Math.hypot(x-b.x,z-b.z);
        key.s=1;for(let i=0;i<6;i++)tick(.05);key.s=0;
        return [first,Math.hypot(x-b.x,z-b.z)];
      });
      assert.ok(movement[0]>.49&&movement[1]<.04,s+' '+movement.join(','));
      await p.keyboard.press('e');
      assert.equal(await p.getAttribute('#xueyuan','aria-pressed'),'true',s);
    }
    await p.click('#grounds');
    for(const [id,k] of [['skylights',.962],['dormpath',.806],['lightwell',.812],['wicket',.88],['bend',.9]]){
      await p.click('[data-site="'+id+'"]');
      const start=await tick(12);
      await p.click('#openLens');
      const view=await tick(4);
      assert.equal(view.err,0);
      assert.ok(Math.abs(view.y-1.62)<.001&&Math.abs(view.zoom-k)<.001,id);
      if(['skylights','dormpath','lightwell'].includes(id)){
        const width=Math.tan(view.fov*Math.PI/360)*view.aspect;
        assert.ok(Math.abs(width-Math.tan(31*Math.PI/180)*Math.max(.75,view.aspect))<.001,id);
      }
      await snap(id);
      await p.click('#lensClose');
      const back=await tick(8);
      assert.equal(back.zoom,start.zoom);
      assert.equal(back.h,start.h);
      await p.click('#campusButton');await p.click('#grounds');
    }
    await p.click('[data-site="lower"]');
    const home=await tick(24);
    if(apple)await p.tap('#openLens');
    else await p.keyboard.press('p');
    await p.waitForSelector('#lens');
    assert.equal(await p.isVisible('#hud'),false);
    await p.click('#lensIn');
    await p.keyboard.down('w');
    const eye=await tick();
    await p.keyboard.up('w');
    assert.ok(Math.abs(eye.y-1.62)<.001&&eye.zoom>1&&eye.x===home.x&&eye.z===home.z);
    await p.click('#lensTime');await tick();
    await p.click('#lensTime');await tick();
    await snap('lens');
    const [download]=await Promise.all([p.waitForEvent('download'),p.click('#shutter')]);
    const file=await download.path();
    const png=fs.readFileSync(file);
    assert.equal(png.toString('ascii',1,4),'PNG');
    assert.ok(png.length>50000);
    if(shots)fs.copyFileSync(file,shots+'/'+(apple?'phone':quality)+'-print.png');
    await p.click('#lensRain');await tick(36);
    assert.equal(await p.getAttribute('#lensRain','aria-pressed'),'true');
    await p.keyboard.press('Escape');
    const back=await tick();
    assert.equal(back.err,0);
    assert.ok(back.x===home.x&&back.z===home.z&&back.h===home.h&&back.zoom===home.zoom);
    assert.ok(await p.isVisible('#hud'));
    await snap('after-rain');
    await p.click('#campusButton');
    await p.click('#grounds');
    await p.click('[data-site="portico"]');
    await tick(30);
    await p.click('#campusButton');
    assert.equal(await p.getAttribute('#grounds','aria-pressed'),'true');
    assert.equal(await p.locator('#campusList button').first().getAttribute('data-site'),'portico');
    await p.click('#campusClose');
    const {groundStart}=await import('../campus-grounds.js');
    for(const [photo,id] of [['garageexit','outbound'],['xueyuanentry','canopy'],['ticketwindow','window']]){
      await p.keyboard.press('v');
      await tick(60);
      await p.click('#bPlaces');
      await p.click('#photoViews');
      await p.selectOption('#gardenFacing','#'+photo);
      await tick(60);
      await p.click('#gardenRide');
      const a=await tick(30),hash='#xueyuan/'+id,b=groundStart(hash);
      assert.equal(new URL(p.url()).hash,hash);
      assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.01&&Math.cos(a.h-b.h)>.9999,photo);
      assert.equal(a.err,0);
    }
    assert.deepEqual(failures,[]);
    console.log(apple?'WebKit':quality,streets.length,'street walks and',showcase.length,'Open Day starts, all directory frames, five camera presets, photo export and return passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
