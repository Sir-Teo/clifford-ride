// A clear line of sight just above the divider on 金山大道西. Render
// only the hills so traffic and foliage cannot hide a broken skyline.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const page=await browser.newPage();
    await page.route('**/ridgeline.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await page.goto(new URL('ridgeline.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const {day,rain,error}=await page.evaluate(async()=>{
      const T=await import('./lib/three.module.min.js');
      const {landCoverTexture,distantRidges}=await import('./ridges.js');
      const scene=new T.Scene(),camera=new T.PerspectiveCamera(15,16/9,.1,9000);
      camera.position.set(813,9.20146,-1780);
      camera.rotation.set(0,-37*Math.PI/180,0,'YXZ');
      scene.fog=new T.FogExp2(0xffffff,.0005);
      const sky={land:{value:landCoverTexture()},sd:{value:new T.Vector3(0,1,0)},
        rain:{value:0},star:{value:0}};
      distantRidges(scene,sky);
      const r=new T.WebGLRenderer(),target=new T.WebGLRenderTarget(1280,720);
      r.setRenderTarget(target);
      r.setClearColor(0xffffff);
      function section(wet){
        sky.rain.value=wet;
        r.render(scene,camera);
        const pixels=new Uint8Array(4*110);
        r.readRenderTargetPixels(target,950,350,1,110,pixels);
        return Array.from({length:110},(_,i)=>255-pixels[(109-i)*4]);
      }
      return {day:section(0),rain:section(1),error:r.getContext().getError()};
    });
    assert.equal(error,0);
    // Row 320 intersects a 55 m slope 3.18 km away. At row 325 the
    // first intersection is a much closer, 23 m saddle. Contrast must
    // fall gradually there and reach zero at the skirt.
    assert.equal(day[0],0);
    assert.ok(day[35]>140&&rain[35]<.55*day[35]);
    assert.ok(day[65]>.52*day[60]&&day[65]>45);
    assert.ok(day[98]<5);
    assert.ok(day.slice(50,99).every((value,i)=>Math.abs(value-day[49+i])<29));
    console.log('Jinshan ridge contrast', [35,60,65,98].map(i=>[day[i],rain[i]]));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
