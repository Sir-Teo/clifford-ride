// Open the exported gallery with network access disabled.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {resolve,join}=require('node:path');
const {pathToFileURL}=require('node:url');
const {existsSync}=require('node:fs');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  const dir=resolve(process.argv[2]||'dist/views');
  try{
    for(const width of [1280,375,320]){
      const page=await browser.newPage({viewport:{width,height:width>500?800:760},offline:true});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('requestfailed',r=>{if(r.failure().errorText!=='net::ERR_ABORTED')errors.push(r.url())});
      await page.goto(pathToFileURL(join(dir,'index.html')).href);
      const select=page.locator('select');
      assert.equal(await select.locator('option').count(),69);
      const day=page.getByRole('button',{name:'Day',exact:true}),night=page.getByRole('button',{name:'Night',exact:true});
      const check=async (id,quality='full',dark=false)=>{
        await page.evaluate(()=>Promise.all(['first','second'].map(id=>document.getElementById(id).decode())));
        const prefix=Number(await select.inputValue())<24?'photos/':'';
        const suffix='-'+id+(dark?'-night':'')+'.png';
        assert.equal(await page.locator('#first').getAttribute('src'),prefix+'full'+suffix);
        assert.equal(await page.locator('#second').getAttribute('src'),prefix+'compact'+suffix);
        assert.equal(await page.locator('nav [aria-current=true] img').getAttribute('src'),prefix+'full'+suffix);
        assert.equal(await day.getAttribute('aria-pressed'),String(!dark));
        assert.equal(await night.getAttribute('aria-pressed'),String(dark));
        assert.equal(await page.locator('#open').getAttribute('href'),
          '../clifford-offline.html?quality='+quality+(dark?'&time=night':'')+'#'+id);
        assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
        assert.ok(await page.evaluate(()=>document.querySelector('#open').getBoundingClientRect().bottom<=innerHeight));
      };
      await check('lakeview');
      await night.click();
      await check('lakeview','full',true);
      await day.click();
      if(width>500){
        await page.keyboard.press('ArrowRight');
        await check('hedgewalk');
        await page.getByRole('button',{name:/^Qianse · Tortoise/}).click();
      }else await select.selectOption('3');
      await check('tortoise');
      await page.getByRole('button',{name:'Compare'}).click();
      await page.locator('input').focus();
      await page.keyboard.press('ArrowRight');
      assert.equal(await page.locator('input').inputValue(),'51');
      await check('tortoise');
      if(process.env.RIDE_PROOF)await page.screenshot({path:join(process.env.RIDE_PROOF,'gallery-'+width+'.png')});
      await night.click();
      await check('tortoise','full',true);
      assert.equal(await page.locator('input').inputValue(),'51');
      assert.ok(await page.locator('input').isVisible());
      await page.getByRole('button',{name:'Compact'}).click();
      await page.getByRole('button',{name:'Next location'}).click();
      await check('brickwalk','compact',true);
      if(width>500)await page.getByRole('button',{name:/^Convention centre/}).click();
      else await select.selectOption('20');
      await check('convention','compact',true);
      if(width>500)await page.getByRole('button',{name:/Kornville/}).click();
      else await select.selectOption('31');
      await check('kornville','compact',true);
      if(process.env.RIDE_PROOF)await page.screenshot({path:join(process.env.RIDE_PROOF,'gallery-night-'+width+'.png')});
      await day.click();
      await check('kornville','compact');
      assert.equal(new URL(page.url()).hash,'#kornville');
      await page.reload();
      await check('kornville');
      await page.goto(pathToFileURL(join(dir,'index.html')).href+'#no2');
      await page.waitForSelector('#first[src$="full-no2.png"]');
      await check('no2');
      assert.ok(existsSync(join(dir,'../clifford-offline.html')));
      assert.deepEqual(errors,[]);
      console.log('Offline gallery passed at',width);
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
