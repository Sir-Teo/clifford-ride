// Test the exported HTML without a server, fonts or map requests.
const {chromium}=require('playwright');
const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu']});
  try{
    const html=fs.readFileSync(process.argv[2]||'rides.html','utf8');
    for(const width of [1130,390,320]){
      const touch=width<500, height=touch?844:830;
      const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch});
      const errors=[];
      page.on('request',r=>errors.push(r.url()));
      page.on('pageerror',e=>errors.push(e.message));
      await page.setContent(html);
      await page.waitForSelector('#steps button',{timeout:10000});
      const label=id=>page.locator('#'+id).textContent();
      const click=s=>touch?page.locator(s).tap():page.locator(s).click();
      assert.equal(await label('total'),'1.57 km');
      assert.equal(await label('rise'),'23 m');
      assert.equal(await page.locator('#start option').count(),20);
      assert.match(await label('count'),/20 places · 380 rides/);
      assert.equal(await page.locator('#finish option:disabled').count(),1);
      await click('#steps li:nth-child(2) button');
      assert(await page.locator('#dot').isVisible());
      const check=async lang=>{
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        assert(await page.evaluate(()=>!document.querySelector('#readout').textContent.includes('NaN')));
        if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/atlas-'+width+'-'+lang+'.jpg',quality:91,fullPage:true});
      };
      await check('en');
      await click('#long');
      assert.equal(await label('total'),'3.55 km');
      await click('#swap');
      assert.equal(await page.locator('#start').inputValue(),'18');
      await click('#short');
      await click('#up');
      // The gentler 福宁路 bend lowers the old hospital climb to 52.23 m.
      // Line 22 to 倚云居 now leads the atlas at 56.83 m.
      assert.equal(await page.locator('#start').inputValue(),'11');
      assert.equal(await page.locator('#finish').inputValue(),'18');
      assert.equal(await label('rise'),'57 m');
      await click('#lang');
      assert.equal(await label('title'),'骑行路线图集');
      assert.match(await label('count'),/20 个地点 · 380 条路线/);
      await page.selectOption('#start','8');
      await page.selectOption('#finish','2');
      await click('#steps li:nth-child(2) button');
      await check('zh');
      await page.locator('#seek').focus();
      await page.keyboard.press('End');
      assert(!await page.locator('#dot').isVisible());
      assert.deepEqual(errors,[]);
      console.log('Offline atlas passed at',width);
      await page.close();
    }
  } finally{
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
