// Compare the same low survey with full instance bands and with frustum
// selection. Refresh the shadow map on both renders without ticking the clock.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const phone=!!process.env.WEBKIT,canopy=!!process.env.CANOPY_ONLY;
  const browser=await (phone?webkit:chromium).launch(phone?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1060,height:642},
      hasTouch:phone,isMobile:phone,reducedMotion:'reduce'}),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const next=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:next(f);
    });
    await p.route('**/app.js',async route=>{
      const response=await route.fetch(),source=await response.text();
      const body=source.replace('streetView.update(treeView,sun.shadow.getFrustum());',`
        if(window.wholeBands){
          ${canopy?'streetView.reset();streetView.update(treeView,sun.shadow.getFrustum());':
            'for(const l of layers)l.instances.draw();'}
          for(const tile of [...canopyTiles,distantPalms])tile.cull({intersectsBox:()=>true});
          streetView.reset();
        }else streetView.update(treeView,sun.shadow.getFrustum());`);
      assert.notEqual(source,body);
      await route.fulfill({response,body});
    });
    const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
    assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
    url.searchParams.set('quality',phone?'compact':'full');
    url.hash=canopy?'survey/551/854/336/5/71/1.8':'survey/590.28/823.28/315/-3/67/1.7';
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:150000});
    const rows=await p.evaluate(()=>{
      const {cam,R,tick,render}=ride,gl=R.getContext(),rows=[];
      for(let i=0;i<12;i++)tick(.05);
      render();
      const draw=R.renderBufferDirect;
      let work;
      R.renderBufferDirect=function(...args){
        const n=R.info.render.triangles;
        draw.apply(this,args);
        if(args[4].isInstancedMesh)work[args[0]===cam?'camera':'other']+=R.info.render.triangles-n;
      };
      function frame(whole,refresh){
        window.wholeBands=whole;
        R.shadowMap.needsUpdate=refresh;
        work={camera:0,other:0};
        render();
        const {drawingBufferWidth:w,drawingBufferHeight:h}=gl;
        const pixels=new Uint8Array(w*h*4);
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        if(gl.getError())throw Error('WebGL error');
        if(!pixels.some((c,i)=>i%4===0&&Math.abs(c-pixels[0])>20))throw Error('Blank frame');
        work.total=R.info.render.triangles;work.calls=R.info.render.calls;
        return {work,pixels};
      }
      for(const refresh of [true,false]){
        const a=frame(true,refresh),b=frame(false,refresh);
        let diff=0,max=0;
        for(let i=0;i<a.pixels.length;i++)if(a.pixels[i]!==b.pixels[i]){
          diff++;max=Math.max(max,Math.abs(a.pixels[i]-b.pixels[i]));
        }
        rows.push({refresh,full:a.work,selected:b.work,diff,max});
      }
      R.renderBufferDirect=draw;
      return rows;
    });
    console.log(rows);
    assert.deepEqual(errors,[]);
    for(const r of rows){
      assert.equal(r.diff,0);
      assert.ok(r.selected.camera>0&&r.selected.camera<r.full.camera);
      if(r.refresh)assert.ok(r.selected.other>0&&r.selected.other<r.full.other);
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
