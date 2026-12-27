// Run after tools/approach-gallery.mjs. The album must work from a file URL.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');

async function check(browser,width){
  const page=await browser.newPage({viewport:{width,height:800},offline:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const dir=resolve(process.argv[2]||'dist/map-approaches');
  await page.goto(pathToFileURL(resolve(dir,'index.html')).href+'#pin19');
  const title=page.locator('h1');
  assert.equal(await title.textContent(),'Qianse Garden');
  assert.equal(await page.locator('#routes option').count(),27);
  for(const q of ['compact','full']){
    await page.click('#'+q);
    for(let index=0;index<27;index++){
      await page.selectOption('#routes',{index});
      const result=await page.evaluate(async()=>{
        await Promise.all([...document.images].map(img=>img.decode()));
        return {width:document.documentElement.scrollWidth,id:document.querySelector('#routes').value,
          hash:location.hash,sources:[...document.images].map(i=>i.src),href:document.querySelector('#ride').href};
      });
      assert.ok(result.width<=width,result.id);
      assert.equal(result.hash,'#'+result.id);
      assert.ok(result.sources.every(src=>src.includes(q+'-'+result.id)));
      const url=new URL(result.href);
      assert.equal(url.searchParams.get('quality'),q);
      if(result.id==='pin19')assert.equal(url.hash,'#parkride');
      if(result.id==='lobby12')assert.equal(url.hash,'#club');
      if(result.id.startsWith('road'))assert.equal(url.hash,'');
    }
  }
  await page.click('#next');
  assert.equal(await title.textContent(),'Clifford Avenue');
  await page.click('#prev');
  assert.equal(await title.textContent(),'Qianse Garden');
  await page.click('#next');
  await page.keyboard.press('ArrowRight');
  assert.equal(await title.textContent(),'Clifford Hospital');
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('Offline approaches passed at',width);
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    for(const width of [1360,375,320])await check(browser,width);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
