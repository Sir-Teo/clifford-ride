// Same camera, time and refreshed shadows. Change only ridge selection.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');

async function run(){
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8794/');
  const phone=!!process.env.WEBKIT;
  const browser=await (phone?webkit:chromium).launch(phone?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
  });
  try{
    const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1032,height:632},
      hasTouch:phone,isMobile:phone,reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
      let seed=66;
      Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    });
    await page.route('**/wall-view.js',async route=>{
      const response=await route.fetch(),source=await response.text();
      const body=source.replace('  addRidge(scene,camera,near,candidates);',
        '  if(!window.baseline)addRidge(scene,camera,near,candidates);');
      assert.notEqual(body,source);
      await route.fulfill({response,body});
    });
    url.searchParams.set('quality',phone?'compact':process.env.QUALITY||'compact');
    url.hash='campus/gardengate';
    await page.goto(url.href);
    await page.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:90000});
    for(const pose of [
      [1241.4,232,270,-3,68,2.2],[1244,244,269,0,74,2.4],
      [1253,215,243,-2,65,2.1],[1197,412,253,0,72,2.3],
      [1241.4,232,270,1,34,1.65,2],[1241.4,232,270,-3,68,2.2],
      [1262,294,270,-2,66,1.7],[1241.4,232,270,-4,68,.21],
      [1241.4,232,180,-4,68,2.2],[1241.4,232,270,-16,68,31]
    ]){
      const result=await page.evaluate(async ([x,z,hdg,v,fov,h,t=0])=>{
        const W=await import('./world.js');
        const {R,cam,player}=ride,gl=R.getContext();
        Object.assign(player,{x,z,h:hdg*Math.PI/180});ride.setTime(t);
        for(let i=0;i<5;i++)ride.tick(.05);
        cam.position.set(x,W.ground(x,z)+h,z);
        cam.rotation.set(v*Math.PI/180,-hdg*Math.PI/180,0,'YXZ');
        cam.near=.1;cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
        function draw(baseline){
          window.baseline=baseline;
          R.shadowMap.needsUpdate=true;
          ride.render();
          const pixels=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
          gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
          return {pixels,t:R.info.render.triangles,c:R.info.render.calls};
        }
        draw(true);
        const a=draw(true),b=draw(false);
        let changed=0;
        for(let j=0;j<a.pixels.length;j++)if(a.pixels[j]!==b.pixels[j])changed++;
        return {calls:[a.c,b.c],triangles:[a.t,b.t],changed,error:gl.getError()};
      },pose);
      console.log(pose.join(','),JSON.stringify(result));
      assert.equal(result.changed,0);
      assert.equal(result.error,0);
      const [before,after]=result.triangles;
      if(pose[0]===1241.4&&pose[2]===270&&pose[5]===2.2)assert.ok(after<before*.9);
      if(pose[0]>1256||pose[5]<.5||pose[5]>=7||pose[2]===180)assert.equal(before,after);
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
