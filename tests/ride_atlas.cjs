// Test the exported HTML without a server, fonts or map requests.
const {chromium}=require('playwright');
const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu']});
  try{
    const html=fs.readFileSync(process.argv[2]||'rides.html','utf8');
    const start=html.indexOf('const world={');
    assert.ok(start>=0);
    const {roads,routes}=JSON.parse(html.slice(start+'const world='.length,html.indexOf(';\n',start)));
    assert.ok(roads.length>0&&roads.every(r=>Number.isInteger(r.c)&&r.c<=8));
    const lane=roads.find(r=>r.widths&&r.p.at(-1).join()==='-509,349.4');
    assert.ok(lane&&lane.widths.length===lane.p.length);
    assert.deepEqual([lane.widths[0],lane.widths.at(-1)],[10,4.1]);
    for(const width of [1130,390,320]){
      const touch=width<500, height=touch?844:830;
      const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch});
      const errors=[];
      page.on('request',r=>errors.push(r.url()));
      page.on('pageerror',e=>errors.push(e.message));
      await page.setContent(html);
      await page.waitForSelector('#steps button',{timeout:10000});
      // The elevation chart and route overlay still work when every
      // street is missing. Verify the street layer on the canvas too.
      const painted=await page.locator('#map').evaluate(c=>{
        const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
        let n=0;
        for(let i=0;i<data.length;i+=4)if(data[i]===251&&data[i+1]===253&&data[i+2]===245)n++;
        return n;
      });
      assert.ok(painted>30,'Missing streets at '+width+'px');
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
      // Check the highest sampled climb as well as its rounded label.
      const climb=routes.find(t=>t.i===11&&t.j===18).up;
      assert.equal(climb,Math.max(...routes.map(t=>t.up)));
      assert.equal(climb.toFixed(2),'54.76');
      assert.equal(await page.locator('#start').inputValue(),'11');
      assert.equal(await page.locator('#finish').inputValue(),'18');
      assert.equal(await label('rise'),Math.round(climb)+' m');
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
