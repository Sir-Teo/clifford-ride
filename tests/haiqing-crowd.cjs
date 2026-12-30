// Hold the optional avatar swap until the first crowd has been measured.
// Compare the exact same animation frame with and without per-pass trimming.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const compact=!!process.env.WEBKIT,quality=compact?'compact':'full';
(async()=>{
  const browser=await (compact?webkit:chromium).launch(compact?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
  });
  try{
    const p=await browser.newPage({viewport:compact?{width:390,height:844}:{width:960,height:540},
      hasTouch:compact,isMobile:compact,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
      let seed=66;
      Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967796);
    });
    const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
    assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
    url.searchParams.set('quality',quality);
    url.hash='bike/-622.4/251.64/1.57';
    if(!compact)await p.route('**/app.js',async r=>{
      const response=await r.fetch(),source=await response.text();
      const body=source.replace('then(p=>life.dress(p))','then(p=>{window.swapCrowd=()=>life.dress(p)})');
      assert.notEqual(body,source);
      await r.fulfill({response,body});
    });
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:120000});
    if(!compact)await p.waitForFunction(()=>window.swapCrowd!=null);
    for(const stage of compact?['plain']:['plain','dressed']){
      const result=await p.evaluate(stage=>{
        const {tick,render,S,R}=ride;
        if(stage==='dressed')window.swapCrowd();
        else for(let i=0;i<20;i++)tick(.05);
        tick(.00001);
        const meshes=S.children.filter(o=>o.visible&&o.geometry?.attributes[stage==='plain'?'iTop':'iF']);
        const count=()=>meshes.reduce((n,m)=>n+m.count,0),initial=count();
        const gl=R.getContext(),direct=R.renderBufferDirect;
        let people=0;
        R.renderBufferDirect=function(c,s,g,...args){
          const start=R.info.render.triangles;
          direct.call(R,c,s,g,...args);
          if(g.attributes.iTop||g.attributes.iF)people+=R.info.render.triangles-start;
        };
        const frame=()=>{
          people=0;
          R.shadowMap.needsUpdate=true;
          render();
          const pixels=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
          gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
          return {pixels,people};
        };
        const hooks=meshes.map(({onBeforeRender,onBeforeShadow,onAfterRender,onAfterShadow})=>
          ({onBeforeRender,onBeforeShadow,onAfterRender,onAfterShadow}));
        for(const m of meshes)m.onBeforeRender=m.onBeforeShadow=m.onAfterRender=m.onAfterShadow=()=>{};
        frame();
        const reference=frame();
        meshes.forEach((m,i)=>Object.assign(m,hooks[i]));
        const actual=frame();
        R.renderBufferDirect=direct;
        return {initial,restored:count(),before:reference.people,after:actual.people,
          same:reference.pixels.every((v,i)=>actual.pixels[i]===v),gl:gl.getError()};
      },stage);
      console.log(quality,stage,result);
      assert.ok(result.initial>0&&result.initial===result.restored);
      assert.ok(result.after>0&&result.after<=result.before);
      assert.ok(result.same);
      assert.equal(result.gl,0);
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
