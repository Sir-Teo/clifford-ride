// Compare the Upper Elementary doorway with an unrestricted estate pass.
// Run against the local source server, then repeat with WEBKIT=1.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');

async function run(){
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  const phone=!!process.env.WEBKIT,quality=phone?'compact':'full';
  url.searchParams.set('quality',quality);
  // Compare exact pixels without the smoothing that varies between frames.
  url.searchParams.set('aa','msaa');url.searchParams.set('surface','0');
  url.hash='school/classroom/1';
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
      const response=await route.fetch(),source=await response.text();
      const body=source.replace('cam.userData.streetView=section.street?.',
        'cam.userData.streetView=window.unrestricted?null:section.street?.');
      assert.notEqual(body,source);
      await route.fulfill({response,body});
    },{times:1});
    await p.goto(url.href,{timeout:400000});
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:400000});
    assert.equal(await p.evaluate(()=>ride.quality),quality);
    for(let view=1;view<=8;view++){
      if(view>1&&view<=7)await p.evaluate(n=>ride.shot(n),view-1);
      // The desktop second lens just catches the lawn on the left. In
      // portrait the door is off screen. Also look straight through the
      // classroom and foyer doors so both profiles exercise the opening.
      const exterior=view===8||view===2&&!phone;
      const sample=await p.evaluate(({view,exterior})=>{
        const {R,cam,PO}=ride;
        ride.tick(.05);
        if(view===8){
          cam.position.set(307.65,35.14,-200.04);
          cam.rotation.set(0,Math.PI,0);
          cam.updateMatrixWorld();
        }
        const gl=R.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
        const render=PO.render,mask=cam.layers.mask;
        function frame(kind){
          window.unrestricted=kind==='full';
          try{
            if(kind==='room')PO.render=function(...args){
              cam.layers.set(1);
              render.apply(this,args);
            };
            ride.render();
          }finally{
            PO.render=render;
            window.unrestricted=false;
          }
          if(cam.layers.mask!==mask||cam.userData.streetView)throw Error('Camera visibility leaked');
          const pixels=exterior?new Uint8Array(w*h*4):null;
          if(pixels)gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
          const {calls,triangles}=R.info.render;
          return {pixels,calls,triangles};
        }
        // Capture the uncropped frame first. A mesh accidentally left hidden
        // after the optimized draw must not disappear from the reference.
        const reference=exterior&&frame('full'),actual=frame('normal');
        const stats={view,room:ride.interior,calls:actual.calls,triangles:actual.triangles};
        if(exterior){
          const room=frame('room');
          let visible=0,changed=0,max=0;
          for(let i=0;i<actual.pixels.length;i+=4){
            let contrast=0,delta=0;
            for(let j=i;j<i+3;j++){
              contrast=Math.max(contrast,Math.abs(reference.pixels[j]-room.pixels[j]));
              delta=Math.max(delta,Math.abs(reference.pixels[j]-actual.pixels[j]));
            }
            if(contrast>12)visible++;
            if(delta>0)changed++;
            max=Math.max(max,delta);
          }
          Object.assign(stats,{baseline:reference.triangles,baseCalls:reference.calls,visible,changed,max});
        }
        return {...stats,gl:gl.getError()};
      },{view,exterior});
      console.log(quality,JSON.stringify(sample));
      assert.equal(sample.room,'classroom');
      assert.equal(sample.gl,0);
      assert.ok(sample.triangles>2500,'empty classroom');
      if(!exterior)assert.ok(sample.calls<=22&&sample.triangles<50100,JSON.stringify(sample));
      else{
        assert.ok(sample.visible>10000,'missing exterior through the two doorways');
        // A few edge pixels settle differently between two draws.
        assert.ok(sample.changed<60,'cropped and unrestricted views differ in '+sample.changed+' pixels');
        assert.ok(sample.triangles<sample.baseline*.7&&sample.calls<sample.baseCalls*.8,
          'outside geometry exceeds the doorway budget');
      }
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
