// CHROMIUM_PATH=/usr/bin/chromium node tests/dqu-viewer.cjs path/to/viewer.html [output directory]
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:1240,height:840}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    await page.context().setOffline(true);
    await page.setContent(fs.readFileSync(process.argv[2],'utf8'),{timeout:120000});
    await page.waitForSelector('#loading[hidden]',{state:'attached',timeout:120000});
    const draw=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1)))));
    const out=process.argv[3];
    const snap=async name=>{
      await draw();
      const shot=await page.screenshot();
      assert.ok(shot.length>24000,name);
      if(out){
        fs.mkdirSync(out,{recursive:true});
        fs.writeFileSync(path.join(out,name+'.png'),shot);
      }
      return shot;
    };
    assert.equal(await page.locator('polygon').count(),265);
    assert.equal(await page.locator('polygon.estimated').count(),16);
    assert.match(await page.locator('option:checked').innerText(),/1210 \+ 1211/);
    const before=await snap('front');
    await page.locator('canvas').press('ArrowRight');
    await page.click('#larger');
    assert.ok(!before.equals(await snap('turned')));
    await page.click('#reset');
    await page.click('[data-view="1"]');
    const gate=await snap('gate');
    await page.click('[data-sun="2"]');
    assert.ok(!gate.equals(await snap('night')));
    await page.click('[data-view="2"]');
    await snap('balcony');
    await page.click('[data-view="3"]');
    await page.click('[data-sun="1"]');
    await snap('roof');
    // Build and release every geometry in a single frame. The final
    // selected section must still render after the complete traversal.
    const counts=await page.evaluate(()=>{
      const ids=[],estimates=[];
      for(const p of document.querySelectorAll('polygon')){
        p.dispatchEvent(new MouseEvent('click',{bubbles:true}));
        if(!p.classList.contains('sel')||document.querySelector('#record').value!==p.dataset.i)
          throw new Error('Selection failed '+p.id);
        const label=document.querySelector('option:checked').textContent;
        if(label.startsWith('Estimate ')){
          estimates.push(label);
          if(!document.querySelector('#sources').textContent.includes('estimated'))throw new Error('Unmarked estimate');
        }else ids.push(...label.match(/\d+/g));
      }
      return [ids.length,new Set(ids).size,estimates.length,new Set(estimates).size];
    });
    assert.deepEqual(counts,[300,300,16,16]);
    await page.click('[data-view="4"]');await snap('rear');
    await page.click('#next');assert.equal(await page.inputValue('#record'),'0');
    await page.click('#prev');assert.equal(await page.inputValue('#record'),'264');
    await page.setViewportSize({width:390,height:830});
    assert.equal(await page.locator('dialog,[role=dialog]').count(),0);
    await page.click('#browse');
    assert.equal(await page.isVisible('aside #picker'),true);
    await page.locator('#picker #m24').dispatchEvent('click');
    assert.equal(await page.locator('#picker').isVisible(),false);
    assert.equal(await page.inputValue('#record'),'24');
    await page.click('[data-view="0"]');
    await page.click('[data-sun="0"]');await snap('mobile');
    await page.click('#info');assert.equal(await page.locator('#notes').isVisible(),true);
    await page.keyboard.press('Escape');
    assert.equal(await page.isVisible('#notes'),false);
    assert.equal(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),true);
    assert.deepEqual(errors,[]);
    console.log('D viewer offline · 265 models, 300 outlines and 16 estimates, all cameras, lighting, controls and mobile map passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
