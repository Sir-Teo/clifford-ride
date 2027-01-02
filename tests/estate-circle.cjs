// Cross the palm belt and return to the same vehicle for a complete lap.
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
    const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1060,height:642},
      hasTouch:phone,isMobile:phone,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const next=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:next(f);
    });
    url.searchParams.set('quality',phone?'compact':process.env.QUALITY||'full');
    url.hash='haojing';
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:90000});
    const walkResult=await p.evaluate(async()=>{
      const {D,ground,roads,walls}=await import('./world.js');
      if(!D.avenueApproach||roads[119].w!==19)throw Error('Missing avenue');
      if(walls.some(([x,z])=>Math.hypot(x+138.6,z-87)<17))throw Error('Obstruction in basin');
      const {player:b,tick,key,R,S}=ride;
      const walker=S.getObjectByName('Walker');
      const route=[[-89,87],[-105,87,'palms'],[-120.9,87,'rim'],[-105,87],[-89,87]];
      const stops={};
      let distance=0,maxStep=0,drift=0,peak;
      function walk([x,z,type]){
        const X=b.x,Z=b.z,length=Math.hypot(x-X,z-Z);
        distance+=length;
        for(let i=0;i<Math.ceil(length/.27)+10;i++){
          const d=Math.hypot(x-b.x,z-b.z);
          if(d<.01){
            if(type){
              stops[type]=b.y-ground(b.x,b.z);
              ride.render();
            }
            return;
          }
          b.h=Math.atan2(x-b.x,b.z-z);
          const y=b.y;
          tick(Math.min(.05,d/7.1));
          const step=Math.abs(b.y-y);
          if(!Number.isFinite(step))throw Error('Invalid floor at '+[b.x,b.z]);
          if(step>maxStep){maxStep=step;peak=[b.x,b.z]}
          drift=Math.max(drift,Math.abs((x-X)*(b.z-Z)-(z-Z)*(b.x-X))/length);
          if(drift>.12)throw Error('Deflected at '+[b.x,b.z]+' heading for '+[x,z]);
        }
        throw Error('Stopped at '+[b.x,b.z]+' heading for '+[x,z]);
      }
      const [x,z]=route[0];
      Object.assign(b,{x,z,h:Math.PI/2,y:ground(x,z)+.13});
      for(let i=0;i<16;i++)tick(.05);
      key.w=key.shift=1;
      for(const point of route.slice(1))walk(point);
      key.w=key.shift=0;
      ride.render();
      return {stops,distance,maxStep,peak,drift,gl:R.getContext().getError(),
        same:!!walker&&walker===S.getObjectByName('Walker')};
    });
    // Disable background traffic for a reproducible fixed-obstacle test.
    await p.evaluate(()=>{ride.veh.length=0;ride.player.h=0});
    await p.keyboard.press('f');
    const lap=await p.evaluate(()=>{
      const {driving,key,tick,player:b,cam,R}=ride;
      if(!driving.active||b.on?.r.i!==119)throw Error('Car failed to start on 119');
      let turn=0,error=0,frames=0;
      for(let i=0;i<900&&turn<Math.PI*2;i++){
        const angle=Math.atan2(b.z-87,b.x+138.6),r=Math.hypot(b.x+138.6,b.z-87);
        const h=angle-b.h-.08*(r-49.6);
        const correction=Math.atan2(Math.sin(h),Math.cos(h));
        key.a=correction<.035;
        key.d=correction>.073;
        key.w=b.v<10.4;
        tick(.05);
        const change=angle-Math.atan2(b.z-87,b.x+138.6);
        turn+=Math.atan2(Math.sin(change),Math.cos(change));
        error=Math.max(error,Math.abs(r-49.6));
        if(i>50&&b.v<1)throw Error('Blocked at '+[b.x,b.z]);
        if(i%160===0){
          ride.render();
          if(!cam.position.toArray().every(Number.isFinite))throw Error('Invalid camera');
          frames++;
        }
      }
      key.w=key.a=key.d=0;
      key[' ']=1;
      for(let i=0;i<26;i++)tick(.05);
      return {turn,error,frames,speed:b.v,gl:R.getContext().getError()};
    });
    assert.deepEqual(errors,[]);
    console.log(phone?'WebKit':'Chromium',walkResult,lap);
    assert.ok(walkResult.same&&walkResult.distance>63&&walkResult.maxStep<.13&&!walkResult.gl);
    assert.ok(Object.values(walkResult.stops).every(h=>h>.035&&h<.08));
    assert.ok(lap.turn>=Math.PI*2&&lap.error<4&&lap.frames>=4&&lap.speed===0&&!lap.gl);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
