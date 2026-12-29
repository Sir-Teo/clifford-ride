// Compare both passes without advancing simulation, even when the last
// car is behind the observer or only its shadow enters the frame.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');

async function run(){
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  const phone=!!process.env.WEBKIT,ground=process.env.RANGE==='ground',markings=process.env.RANGE==='markings';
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
    if(ground||markings)await page.route('**/static-range.js',async r=>{
      const response=await r.fetch();
      const source=await response.text();
      const body=markings?source.replace('bindRange(mesh,bounds,parts,count,reach);',
        "bindRange(mesh,bounds,parts,count,reach,markings.has(name));")
        .replace('count,reach=0){','count,reach=0,marking){')
        .replace('eye=reach&&','eye=!(marking&&window.unlimited)&&reach&&'):
        source.replace('eye=reach&&','eye=!window.unlimited&&reach&&');
      assert.notEqual(body,source);
      await r.fulfill({response,body});
    });
    else await page.route('**/instance-view.js',async r=>{
      const response=await r.fetch();
      const body=(await response.text()).replace('export function trafficRange(mesh){',
        'export function trafficRange(mesh){(window.trafficMeshes??=[]).push(mesh);');
      await r.fulfill({response,body});
    });
    url.searchParams.set('quality',ground?'full':phone?'compact':process.env.QUALITY||'compact');
    url.hash='campus/gardengate';
    await page.goto(url.href);
    await page.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:90000});
    let saved=0;
    const poses=markings?[
      [277,872,2,-7,72,2.5],[277,872,180,0,72,2.5],[-338,-255,116,-3,65,1.9],
      [307.65,-135,0,2,67,1.68],[139,-68.3,90,-3,68,2.1],[409,383,0,-2,70,2],
      [99.8,-37.89,90,3,70,2.3],[416,221,270,-3,60,1.8],[111.6,-80,181,0,76,1.71],
      [100.5,-40,0,-6,67,1.7],[0,0,0,-63,65,440],[609.65,-897,0,2,67,1.78],[-478,77,273,0,49,1.69]
    ]:ground?[
      [277,872,2,-7,72,2.5],[-338,-255,116,-3,65,1.9],[-478,77,273,0,49,1.69],
      [-1116.3,351.4,89,22,66,1.58],[307.65,-135,0,2,67,1.68],[259.2,-748.6,90,0,68,1.7],
      [221,385,180,-7,70,3],[0,0,0,-63,65,440],[200,-832,178,4,67,1.8],
      [417.78,-907.48,175,12,55,2.25],[-310,91,163,-5,45,1.75],[547,151,210,5,61,2],
      [201,-459,120,0,68,2.35],[305,875,345,0,60,3],[279,885,354,-3,70,6],
      [214,0,185,2,65,2],[487,144,45,2,61,2],[-1106.68,354.7,113,31,47,1.21]
    ]:[[-398,-808,255,-6,73,2.15],[-445,-786,36,-6,72,2.1],[554,859,344,-4,64,2.06],
      [307.65,-135,0,2,67,1.68],[-1106.68,354.7,113,31,47,1.21],[590,-897,41,30,71,1.7]];
    for(const pose of poses){
      const stats=await page.evaluate(async([x,z,hdg,v,fov,h])=>{
        const W=await import('./world.js');
        const {cam,R,player}=ride,gl=R.getContext();
        Object.assign(player,{x,z,h:hdg*Math.PI/180});
        for(let i=0;i<5;i++)ride.tick(.05);
        cam.position.set(x,W.ground(x,z)+h,z);
        cam.rotation.set(v*Math.PI/180,-hdg*Math.PI/180,0,'YXZ');
        if(h>=20)cam.near=h*.05;
        else cam.near=.1;
        cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
        const frame=()=>{
          R.shadowMap.needsUpdate=true;ride.render();
          const {calls,triangles}=R.info.render;
          const pixels=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
          gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
          return {calls,triangles,pixels};
        };
        const meshes=window.trafficMeshes||[];
        window.unlimited=true;
        const hooks=meshes.map(({onBeforeRender,onBeforeShadow})=>({onBeforeRender,onBeforeShadow}));
        const noop=()=>{};
        for(const m of meshes)m.onBeforeRender=m.onBeforeShadow=noop;
        frame();
        const a=frame();
        meshes.forEach((m,i)=>Object.assign(m,hooks[i]));
        window.unlimited=false;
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
