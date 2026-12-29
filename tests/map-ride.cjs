// Run with the same local server as tests/startup.cjs.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const url=process.env.RIDE_URL||'http://127.0.0.1:8791/';
(async()=>{
  const browser=process.env.WEBKIT
    ?await webkit.launch()
    :await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-webgl']});
  try{
    const page=await browser.newPage({viewport:{width:320,height:640},hasTouch:true,isMobile:true});
    if(process.env.WEBKIT)await page.addInitScript(()=>{
      const get=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(kind,...args){
        return kind==='webgl2'?null:get.call(this,kind,...args);
      };
    });
    const errors=[],requests=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>requests.push(r.url()));
    await page.route('https://fonts.googleapis.com/**',r=>r.abort());
    await page.goto(url+'#ride18');
    await page.waitForSelector('#retry');
    assert(!requests.some(r=>/app\.js|world\.json/.test(r)));
    await page.locator('#load [data-mode=map]').tap();
    await page.waitForSelector('#planner:visible');
    assert(page.url().endsWith('?quality=map#ride18'));
    assert.equal(await page.locator('#tripFrom option').count(),20);
    await page.selectOption('#tripTo',{label:'Qianse Garden'});
    assert.equal(await page.getAttribute('#tripMap','aria-label'),'Main gate → Qianse Garden');
    if(requests.some(r=>r.includes('/bundles/map-ride.js'))){
      assert(requests.some(r=>r.includes('/bundles/map.json')));
      assert(!requests.some(r=>/world\.json|three\.module/.test(r)));
    }
    assert.equal(await page.textContent('#rideTrip'),'Preview walk');
    await page.locator('#rideTrip').tap();
    await page.waitForSelector('#positionDot:visible');
    await page.locator('#rideTrip').tap();
    assert.equal(await page.textContent('#rideTrip'),'Resume');
    await page.locator('#swapTrip').tap();
    assert.equal(await page.inputValue('#scrub'),'0');
    await page.locator('#mapLang').tap();
    assert.equal(await page.textContent('#planTitle'),'步行路线');
    assert.equal(await page.getAttribute('#tripMap','aria-label'),'千色园 → 祈福大道正门');
    await page.selectOption('#tripFrom',await page.inputValue('#tripTo'));
    assert(await page.isDisabled('#rideTrip'));
    await page.selectOption('#tripFrom','0');
    for(const [width,height] of [[320,640],[844,390],[1280,720]]){
      await page.setViewportSize({width,height});
      await page.waitForFunction(()=>document.getElementById('planner').scrollWidth<=innerWidth);
      if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/map-'+width+'.png'});
    }
    assert(!requests.some(r=>/\/(models|tex)\/|\/app\.js/.test(r)));
    await page.locator('#closePlan').click();
    await page.waitForSelector('#retry');
    assert.equal(page.url(),url+'?quality=compact#ride18');
    await page.evaluate(()=>sessionStorage.setItem('clifford-ride-compact-pending','1'));
    await page.reload();
    await page.waitForSelector('#retry');
    assert.equal(await page.isVisible('#planner'),false);
    assert.equal(await page.evaluate(()=>sessionStorage.getItem('clifford-ride-compact-pending')),null);
    await page.addInitScript(()=>Object.defineProperty(navigator,'deviceMemory',{value:2}));
    await page.goto(url);
    await page.waitForSelector('#rideHere');
    await page.locator('#mapPlan').tap();
    await page.waitForSelector('#planner:visible');
    assert(!requests.some(r=>/\/(models|tex)\/|\/app\.js/.test(r)));
    assert.deepEqual(errors,[]);
    console.log('WebGL-free route playback passed');
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
