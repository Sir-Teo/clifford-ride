// Compare the International Building doorway with an unrestricted estate pass.
// Run against the local source server, then repeat with WEBKIT=1.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');

async function run(){
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  const phone=!!process.env.WEBKIT,quality=phone?'compact':'full';
  url.searchParams.set('quality',quality);
  url.hash='school/well';
  const browser=await (phone?webkit:chromium).launch(phone?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
  });
  try{
    const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1080,height:640},
      isMobile:phone,hasTouch:phone,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
      let seed=44;
      Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    });
    await p.route('**/app.js',async route=>{
      const res=await route.fetch(),source=await res.text();
      const body=source.replace('=door.wing.street(cam.position);','=window.unrestricted?null:door.wing.street(cam.position);');
      assert.notEqual(body,source);
      await route.fulfill({response:res,body});
    });
    await p.goto(url.href,{timeout:120000});
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:120000});
    assert.equal(await p.evaluate(()=>ride.quality),quality);
    // The offset 0.6 m east catches the opening in the opposite facade.
    const cases=[[0,4],[0,4.68],[0,2.6],[.6,3.7],[-.65,4],[-2,3],[0,1.5],[4.5,3],[0,4,2]];
    for(const [offset,depth,time=0] of cases){
      const stats=await p.evaluate(([offset,depth,time])=>{
        if(time){ride.setTime(time);ride.tick(.05)}
        const {cam,R,PO,player}=ride;
        cam.position.set(304.5+offset,player.y+1.57,-327-depth);
        cam.lookAt(304.5,player.y+1.38,-327);
        const gl=R.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
        const render=PO.render,mask=cam.layers.mask;
        function frame(full){
          let cropped=false;
          PO.render=function(...args){
            cropped=!!cam.userData.streetView;
            return render.apply(this,args);
          };
          window.unrestricted=full;
          try{ride.render()}finally{PO.render=render;window.unrestricted=false}
          if(cam.layers.mask!==mask||cam.userData.streetView)throw Error('Camera visibility leaked');
          const pixels=new Uint8Array(w*h*4);
          gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
          const {calls,triangles}=R.info.render;
          return {pixels,calls,triangles,cropped};
        }
        frame(true);
        const a=frame(true),b=frame(false);
        let changed=0,max=0;
        for(let i=0;i<a.pixels.length;i++){
          const d=Math.abs(a.pixels[i]-b.pixels[i]);
          if(d)changed++;
          max=Math.max(max,d);
        }
        return {offset,depth,time,base:a.triangles,actual:b.triangles,calls:[a.calls,b.calls],
          cropped:b.cropped,changed,max,gl:gl.getError()};
      },[offset,depth,time]);
      console.log(quality,JSON.stringify(stats));
      assert.equal(stats.gl,0);
      assert.equal(stats.cropped,depth>=2.5);
      assert.equal(stats.changed,0,'doorway view differs from the full estate');
      if(depth>=2.5&&Math.abs(offset)<1){
        assert.ok(stats.actual<stats.base*.72,'excess triangles outside the lobby');
        assert.ok(stats.calls[1]<stats.calls[0]*.85,'excess batches outside the lobby');
      }
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+quality+offset+'-'+depth+'-'+time+'.jpg'});
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
