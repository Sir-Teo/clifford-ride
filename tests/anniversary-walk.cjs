// Walk through the portrait rows and out through the gym passage.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const phone=!!process.env.WEBKIT,quality=phone?'compact':'full';
  const b=await (phone?webkit:chromium).launch(phone?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await b.newPage({viewport:phone?{width:390,height:844}:{width:1100,height:680},hasTouch:phone,isMobile:phone});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const frame=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:frame(f);
    });
    const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
    url.searchParams.set('quality',quality);
    url.hash='school/atrium/8';
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:90000});
    const scene=await p.evaluate(()=>{
      ride.tick(.05);ride.render();
      return [ride.interior,ride.R.info.render.triangles,ride.R.info.render.calls];
    });
    assert.equal(scene[0],'atrium');
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+quality+'-anniversary.jpg',quality:95});
    await p.click('#lensClose');
    const path=await p.evaluate(()=>{
      const {player:b,tick,key,R}=ride;
      let length=0;
      const visits=[];
      for(const [x,z] of [[307.65,-83.4],[298,-83.4],[311.95,-83.4],[307.2,-83.4],[307.2,-66.5],[307.2,-83.4],[307.65,-92.48]]){
        key.w=1;
        for(let i=0;i<520;i++){
          const d=Math.hypot(b.x-x,b.z-z);
          if(d<.01)break;
          const X=b.x,Z=b.z;
          b.h=Math.atan2(x-b.x,b.z-z);
          tick(Math.min(.04,d/2.8));
          length+=Math.hypot(b.x-X,b.z-Z);
        }
        key.w=0;
        if(Math.hypot(b.x-x,b.z-z)>.035)throw Error('Stopped at '+[b.x,b.z]+' toward '+[x,z]);
        ride.render();
        if(R.getContext().getError()||ride.player!==b)throw Error('Route interrupted');
        visits.push(ride.interior);
      }
      return {length,visits};
    });
    assert.deepEqual(errors,[]);
    assert.deepEqual(path.visits,['atrium','atrium','atrium','atrium','gym','atrium','atrium']);
    console.log(quality,scene,path);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
