// Compare both passes without advancing simulation, even when the last
// car is behind the observer or only its shadow enters the frame.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');

async function run(){
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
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
    await page.route('**/instance-view.js',async r=>{
      const response=await r.fetch();
      const body=(await response.text()).replace('export function trafficRange(mesh){',
        'export function trafficRange(mesh){(window.trafficMeshes??=[]).push(mesh);');
      await r.fulfill({response,body});
    });
    url.searchParams.set('quality',phone?'compact':process.env.QUALITY||'compact');
    url.hash='campus/gardengate';
    await page.goto(url.href);
    await page.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:90000});
    let saved=0;
    for(const pose of [[-398,-808,255,-6,73,2.15],[-445,-786,36,-6,72,2.1],[554,859,344,-4,64,2.06],
      [307.65,-135,0,2,67,1.68],[-1106.68,354.7,113,31,47,1.21],[590,-897,41,30,71,1.7]]){
      const stats=await page.evaluate(async([x,z,hdg,v,fov,h])=>{
        const W=await import('./world.js');
        const {cam,R,player}=ride,gl=R.getContext();
        Object.assign(player,{x,z,h:hdg*Math.PI/180});
        for(let i=0;i<5;i++)ride.tick(.05);
        cam.position.set(x,W.ground(x,z)+h,z);
        cam.rotation.set(v*Math.PI/180,-hdg*Math.PI/180,0,'YXZ');
        cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
        const frame=()=>{
          R.shadowMap.needsUpdate=true;ride.render();
          const {calls,triangles}=R.info.render;
          const pixels=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
          gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
          return {calls,triangles,pixels};
        };
        const meshes=window.trafficMeshes;
        const hooks=meshes.map(({onBeforeRender,onBeforeShadow})=>({onBeforeRender,onBeforeShadow}));
        const noop=()=>{};
        for(const m of meshes)m.onBeforeRender=m.onBeforeShadow=noop;
        frame();
        const a=frame();
        meshes.forEach((m,i)=>Object.assign(m,hooks[i]));
        const b=frame();
        let delta=0;
        for(let i=0;i<a.pixels.length;i++)if(a.pixels[i]!==b.pixels[i])delta++;
        return {before:a.triangles,after:b.triangles,calls:a.calls-b.calls,delta,gl:gl.getError()};
      },pose);
      console.log(pose[0],stats);
      assert.equal(stats.gl,0);
      assert.equal(stats.delta,0);
      assert.ok(stats.calls>=0&&stats.before>=stats.after);
      saved+=stats.before-stats.after;
    }
    assert.deepEqual(errors,[]);
    assert.ok(saved>0);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
