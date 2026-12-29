// Dry steering through both branches of the hospital T. Use the measured
// sedan, the live collision grid and the normal third-person follow camera.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const {writeFileSync}=require('node:fs');
const {join}=require('node:path');

(async()=>{
  const touch=!!process.env.WEBKIT,quality=touch?'compact':'full';
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  url.searchParams.set('quality',quality);
  url.hash='drive';
  const browser=await (touch?webkit:chromium).launch(touch?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
  });
  try{
    const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1060,height:642},
      hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const next=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:next(f);
    });
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:120000});
    const {turns,walk,shots}=await p.evaluate(async({save,quality})=>{
      const W=await import('./world.js');
      const {junctions,tryTurn}=await import('./tools/turn-path.js');
      const {driving,player,key,cam,S,R,tick,render}=ride;
      if(ride.quality!==quality||!driving.active)throw Error('Expected the starter sedan');
      ride.veh.length=0;
      const shots={},turns=[],sedan=S.getObjectByName('Player sedan');
      let drawn=false;
      sedan.onAfterRender=(renderer,scene,camera)=>{if(camera===cam)drawn=true};
      function capture(name){
        drawn=false;
        render();
        if(R.getContext().getError())throw Error('WebGL error at '+name);
        if(save)shots[name]=R.domElement.toDataURL('image/jpeg',.92).split(',')[1];
      }
      const {wardWalk,wardLift}=await import('./hospital-walk.js');
      const {rear,front,half}=driving.actor.axles;
      for(const turn of junctions(W.roads,[609,612])){
        const q=tryTurn(turn,driving.clear,rear);
        const name=q.from+'-'+q.to+'-'+q.degrees;
        if(!q.start)throw Error('No clear path for '+name);
        const [x,z,h]=q.start,car=driving.car;
        Object.assign(car,{x,z,h,v:3,steer:0});
        Object.assign(player,{x,z,h,v:3});
        // tick passes the analog inputs to driving.move and updates the
        // camera. Only the initial pose is assigned for each independent run.
        key.w=3/19;
        for(let i=-20;i<q.frames+30;i++){
          const steer=i>=0&&i<q.frames?q.steer:0;
          key.a=Math.max(0,-steer);key.d=Math.max(0,steer);
          tick(.05);
          if(car.v!==3||player.v!==3)throw Error('Stopped at '+[name,i,car.x,car.z]);
          // The inside rear wheel cuts across the wedge beyond the two
          // straight road meshes. It should stay on the concrete apron.
          const c=Math.cos(car.h),s=Math.sin(car.h);
          for(const t of [front,-rear])for(const u of [-half,half]){
            const X=car.x+s*t+c*u,Z=car.z-c*t+s*u;
            if(W.roadGap(X,Z)>0&&wardLift(X,Z)!==.125)
              throw Error('Tyre off the road and apron at '+[name,i,X,Z]);
          }
          if(i!==Math.floor(q.frames/2)&&i!==q.frames+29)continue;
          capture(name+(i<q.frames?'-bend':'-exit'));
          const body=sedan.position.clone();
          const error=Math.hypot(body.x-player.x,body.y-player.y,body.z-player.z);
          body.y+=.82;
          const frame=body.project(cam);
          if(!drawn||!(error<.001&&cam.position.y>car.y&&Math.abs(frame.x)<1&&
              Math.abs(frame.y)<1&&Math.abs(frame.z)<1))throw Error('Lost sedan at '+[name,i,error,drawn,frame.x,frame.y,frame.z]);
        }
        key.w=0;
        const [X,Z,H]=q.end;
        if(!(Math.hypot(car.x-X,car.z-Z,car.h-H)<.001&&player.on?.r.i===q.to))
          throw Error('Wrong exit for '+[name,car.x,car.z,player.on?.r.i]);
        turns.push([q.from,q.to,q.degrees,q.attempts]);
      }
      // Independent walk from the taper, following the kerb continuously
      // to the far end and back without resetting at the turn.
      const walk=[],n=Math.ceil(wardWalk.length/.24);
      const [x,z]=wardWalk.point(.04,0);
      driving.park();
      Object.assign(player,{x,z,v:0,h:Math.PI/2});
      for(let i=0;i<8;i++)tick(.05);
      key.w=key.shift=1;
      for(const dir of [1,-1]){
        let distance=0,step=0;
        for(let j=1;j<=n;j++){
          const s=.04+(wardWalk.length-.08)*(dir===1?j:n-j)/n;
          const [u,v]=wardWalk.point(s,0);
          for(let k=0;k<12;k++){
            const {x,z,y}=player,d=Math.hypot(u-x,v-z);
            if(d<.003)break;
            player.h=Math.atan2(u-x,z-v);
            tick(Math.min(.05,d/5.4));
            distance+=Math.hypot(player.x-x,player.z-z);
            step=Math.max(step,Math.abs(player.y-y));
          }
          const lift=wardLift(player.x,player.z);
          if(!(Math.hypot(player.x-u,player.z-v)<.01&&lift>.14&&
              Math.abs(player.y-W.ground(player.x,player.z)-lift)<.01))
            throw Error('Missed hospital path at '+[dir,s,u,v,player.x,player.z,player.y-W.ground(player.x,player.z),lift]);
          if(Math.abs(s-12)<.12)capture(dir===1?'walk-south':'walk-west');
        }
        if(!(Math.abs(distance-wardWalk.length)<.15&&step<.08))throw Error('Footway continuity '+[distance,step]);
        walk.push({distance,step});
      }
      key.w=key.shift=0;
      return {turns,walk,shots};
    },{quality,save:!!process.env.SHOTS});
    if(process.env.SHOTS)for(const [name,data] of Object.entries(shots))
      writeFileSync(join(process.env.SHOTS,quality+'-hospital-'+name+'.jpg'),Buffer.from(data,'base64'));
    assert.deepEqual(errors,[]);
    assert.equal(turns.length,4);
    console.log(quality,{turns,walk});
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
