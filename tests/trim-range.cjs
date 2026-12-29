// Serve the unbundled checkout. Draw each view twice in one browser task,
// with a fresh shadow pass and no intervening simulation or asset loads.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const poses=[
  [238,789,11,-2,67,1.9],
  [238,812,170,-4,64,1.72],
  [542.787,776.343,207,-10,65,5.907],
  [540.666,774.221,224,-13,64,6.02],
  [-505,478,270,-5,66,1.9],
  [-598,1,62,-8,67,3],
  [-654,22,93,-27,60,39],
  [928,-167.73,270,-3,67,2.05],
  [692.05,-85.45,0,-5,65,1.82],
  [98.2,-250,348,-5,69,2.35],
  [202,-395,108,-6,68,1.7],
  [-648,76,12,-4,66,2.2],
  [-498,803,190,-4,65,2.2],
  [547,-960,125,-4,69,3],
  [536,-948,202,-7,66,3,2],
  [1122,357,275,-4,65,2.2]
];
async function profile(touch){
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  const browser=await (touch?webkit:chromium).launch(touch?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
  });
  try{
    const quality=touch?'compact':'full',errors=[];
    const page=await browser.newPage({isMobile:touch,hasTouch:touch,reducedMotion:'reduce',
      viewport:touch?{width:540,height:960}:{width:1376,height:820}});
    page.on('pageerror',e=>errors.push(e.message));
    // Keep uploaded buffers and draw order identical. Only switch the
    // trim callbacks, restoring each tile's original draw span and count.
    await page.route('**/detail.js',async route=>{
      const response=await route.fetch();
      const body=(await response.text()).replace('trimRange(m,work);',`
        trimRange(m,work);
        const draw=m.onBeforeRender,shadow=m.onBeforeShadow,count=m.count,g=m.geometry;
        const spans=g[Object.getOwnPropertySymbols(g).find(k=>k.description==='static draw spans')];
        (window.trimSwitch??=[]).push(on=>{
          if(spans)spans.length=0;
          if(m.isInstancedMesh)m.count=count;
          else g.setDrawRange(0,g.index.count);
          m.onBeforeRender=on?draw:()=>{};
          m.onBeforeShadow=on?shadow:()=>{};
        });
      `);
      await route.fulfill({response,body});
    });
    await page.addInitScript(()=>{
      let seed=66;
      Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
      const next=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:next(f);
    });
    url.searchParams.set('quality',quality);
    url.hash='campus/gardengate';
    await page.goto(url.href);
    await page.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:150000});
    assert.equal(await page.evaluate(()=>ride.quality),quality);
    let before=0,after=0,calls=0,revised=0;
    for(const pose of poses){
      const [a,b]=await page.evaluate(async([x,z,heading,pitch,fov,height,time=0])=>{
        const {ground}=await import('./world.js');
        const {R,cam,player}=ride,rad=Math.PI/180;
        Object.assign(player,{x,z,h:heading*rad});
        ride.setTime(time);
        for(let i=0;i<5;i++)ride.tick(.05);
        ride.S.getObjectByName('Walker').visible=false;
        cam.position.set(x,ground(x,z)+height,z);
        cam.rotation.set(pitch*rad,-heading*rad,0,'YXZ');
        cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
        ride.life.update(0,x,z,true,time===2?34:99,player,time===2);
        const gl=R.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
        const rgba=new Uint8Array(w*h*4),stats=[];
        let reference;
        for(const enabled of [false,true]){
          for(const toggle of window.trimSwitch)toggle(enabled);
          R.shadowMap.needsUpdate=true;ride.render();
          gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
          if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL error at '+[x,z]);
          if(enabled){
            if(rgba.some((c,i)=>c!==reference[i]))throw Error('Changed pixels at '+[x,z]);
          }else reference=rgba.slice();
          const {triangles,calls}=R.info.render;
          stats.push({triangles,calls});
        }
        return stats;
      },pose);
      assert(b.triangles<=a.triangles&&b.triangles>0);
      before+=a.triangles;after+=b.triangles;calls+=a.calls;revised+=b.calls;
    }
    assert.deepEqual(errors,[]);
    assert(after<before);
    console.log(quality,{views:poses.length,before,after,calls,revised});
  }finally{await browser.close()}
}
(async()=>{await profile(false);await profile(true)})().catch(e=>{console.error(e);process.exitCode=1});
