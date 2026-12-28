// Run after the offline game and the estate index are built.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const errors=[];
  try{
    const page=await browser.newPage({offline:true,viewport:{width:1180,height:805},reducedMotion:'reduce'});
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(resolve('dist/estate/index.html')).href);
    assert.deepEqual(errors,[]);
    const check=await page.evaluate(()=>{
      const valid=pose=>pose?.length===6&&pose.every(Number.isFinite);
      return [site.r.length,site.s.length,site.b.length,
        site.r.every(t=>valid(t.pose)&&t.hits<=t.count),
        site.s.every(t=>valid(t.above)&&(t.matches.length||t.replacement)),
        site.b.every(t=>valid(t.above)&&(!t.pose||valid(t.pose))),
        site.r.every(t=>t.near.every(([j])=>site.cameras[j]))];
    });
    assert.deepEqual(check,[1115,5785,5370,true,true,true,true]);
    const [pathEye,warehouse]=await page.evaluate(()=>[site.r[713].pose,site.b[135].above]);
    assert(Math.abs(pathEye[0]-464)<.01&&Math.abs(pathEye[1]-822.7)<.1);
    assert(warehouse[5]<70&&warehouse[4]>=80);
    if(process.env.RIDE_PROOF)await page.screenshot({path:resolve(process.env.RIDE_PROOF,'desktop.png')});
    await page.selectOption('#group','s');
    await page.selectOption('#focus','different');
    assert.match(await page.textContent('#stat'),/^69 /);
    await page.click('#next');
    await page.selectOption('#group','r');
    await page.fill('#search','580');
    await page.press('#search','Enter');
    assert.match(await page.textContent('#name'),/绿怡东路/);
    const profiles=await page.evaluate(()=>site.previews);
    if(profiles.length){
      const checkImage=async (q,key)=>{
        const src=await page.locator('#image').evaluate(async img=>{
          await img.decode();return [img.getAttribute('src'),img.naturalWidth,img.naturalHeight];
        });
        assert.deepEqual(src,['frames/'+q+'/'+key+'.jpg',400,240]);
      };
      await checkImage(profiles[0],'r580');
      await page.click('#turn');
      await checkImage(profiles[0],'v580');
      if(profiles.length===2){
        await page.click('#quality');
        await checkImage(profiles[1],'v580');
        await page.click('#quality');
      }
      await page.click('#turn');
    }
    await page.setViewportSize({width:395,height:804});
    assert.equal(await page.evaluate(()=>document.body.scrollWidth),395);
    await page.click('#reset');await page.click('#centre');
    if(process.env.RIDE_PROOF)await page.screenshot({path:resolve(process.env.RIDE_PROOF,'mobile.png')});
    const base=await page.locator('#launch a').first().getAttribute('href');
    const link=new URL(base,page.url());
    link.searchParams.set('quality','compact');
    const pose=link.hash.slice(8).split('/').map(Number);
    await page.goto(link.href);
    await page.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:90000});
    const camera=await page.evaluate(()=>[...ride.cam.position.toArray(),ride.cam.fov,
      ride.R.getContext().getError()]);
    assert.ok(Math.hypot(camera[0]-pose[0],camera[2]-pose[1])<.01,JSON.stringify({pose,camera}));
    assert.equal(camera[4],0);
    assert.deepEqual(errors,[]);
    console.log('Estate index and game launch passed',check.slice(0,3));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
