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
    for(const width of [1280,375]){
      const page=await browser.newPage({viewport:{width,height:width>500?800:760},offline:true});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('requestfailed',r=>{if(r.failure().errorText!=='net::ERR_ABORTED')errors.push(r.url())});
      await page.goto(pathToFileURL(join(dir,'index.html')).href);
      const select=page.locator('select');
      assert.equal(await select.locator('option').count(),57);
      const check=async id=>{
        await page.evaluate(()=>Promise.all(['first','second'].map(id=>document.getElementById(id).decode())));
        assert.ok((await page.locator('#open').getAttribute('href')).endsWith('#'+id));
        assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
        assert.ok(await page.evaluate(()=>document.querySelector('#open').getBoundingClientRect().bottom<=innerHeight));
      };
      await check('lakeview');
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
      await page.getByRole('button',{name:'Compact'}).click();
      await page.getByRole('button',{name:'Next location'}).click();
      await check('brickwalk');
      assert.equal(await page.locator('#open').getAttribute('href'),'../clifford-offline.html?quality=compact#brickwalk');
      if(width>500)await page.getByRole('button',{name:/Kornville/}).click();
      else await select.selectOption('19');
      await check('kornville');
      assert.ok(existsSync(join(dir,'../clifford-offline.html')));
      assert.deepEqual(errors,[]);
      console.log('Offline gallery passed at',width);
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
