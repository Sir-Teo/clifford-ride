// Saved links from the retired player should enter the interactive map.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const root=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-webgl']});
  try{
    const page=await browser.newPage({viewport:{width:375,height:812},isMobile:true,hasTouch:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('popup',()=>errors.push('popup'));
    page.on('request',r=>{if(r.resourceType()==='media'||/\.mp4|\/app\.js/.test(r.url()))errors.push(r.url())});
    for(const url of ['tour.html','tour.html?cut=full&speed=0.75','tour.html?street=18']){
      await page.goto(new URL(url,root).href,{waitUntil:'commit'});
      await page.waitForSelector('#view.mapView');
      assert.equal(new URL(page.url()).pathname,root.pathname);
      assert.equal(await page.locator('video,dialog,[role=dialog],#filmLink,#find,#book').count(),0);
      assert(await page.isVisible('#rideHere'));
    }
    assert.deepEqual(errors,[]);
    console.log('Legacy film links open the free map without media, popups or WebGL');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
