// The two southbound rows and the northbound median on a local source
// server. Reverse, drive in the legal direction, stop and get out.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
async function audit(touch){
  const quality=touch?'compact':'full';
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  url.searchParams.set('quality',quality);
  url.hash='bike/-152/173/3.1416';
  const browser=await (touch?webkit:chromium).launch(touch?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1060,height:642},
      hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
    });
    await p.route('**/app.js',async route=>{
      const response=await route.fetch();
      const body=(await response.text()).replace('window.ride={','window.ride={indexCar,access,thingH,by,surf,blocked,clearFoot,nearRoad,');
      await route.fulfill({response,body});
    });
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:150000});
    const report=await p.evaluate(async()=>{
      const W=await import('./world.js'),estate=W.pts(W.D.estate[0]);
      const {drivingStreet}=await import('./player-drive.js');
      const {access,thingH,by,surf,blocked,clearFoot,driving,veh,nearRoad}=ride;
      let min=Infinity;
      const doors=[[1.6,0],[-1.6,0],[0,3.1],[0,-3.1],[1.48,1],[-1.48,1],
        [1.48,-1],[-1.48,-1],[.85,3.1],[-.85,3.1],[.85,-3.1],[-.85,-3.1]];
      // Restore the original row after every attempt. Other parked cars
      // remain solid. Do not queue moving vehicles across scripted runs.
      ride.tick(.05);ride.render();
      for(const f of veh)f.x=null;
      access.leave=()=>{};
      const lookup=access.nearby;
      access.nearby=p=>lookup(p);
      let inspected=0,northbound=0,northMin=Infinity;
      for(const t of by[4].a){
        if(t.deckY!=null)continue;
        const {x,z,s}=t,sn=Math.sin(s),cs=Math.cos(s);
        // The closest asphalt to three of the median stalls belongs
        // to cross lanes 21 and 619. Follow their own row onto 17.
        const north=x===-134.9&&z>=149&&z<=837;
        const lane=nearRoad(x,z,north?r=>r.i===17:drivingStreet);
        if(lane?.r.i!==(north?17:18))continue;
        const side=Math.sign(s);
        const player={dist:0};
        const door=doors.some(([u,v])=>{
          const X=x+cs*u+sn*v,Z=z-sn*u+cs*v;
          if(!clearFoot(X,Z,.3)||blocked(X,Z))return false;
          Object.assign(player,{x:X,z:Z,h:Math.atan2(x-X,Z-z),y:surf(X,Z)});
          return lookup(player)?.parked===t;
        });
        if(!door)throw Error('No door '+[x,z]);
        if(!W.inside(estate,x,z)||!driving.enter(player,player,0)||driving.car.x!==x||driving.car.z!==z)
          throw Error('Entry '+[x,z]);
        const c=driving.car;
        const step=(gas,steer)=>{
          const v=Math.abs(c.v);
          driving.move(player,.05,{gas,steer,brake:!gas,wet:0},0);
          if(gas?c.brake:v>.551&&!c.v)throw Error('Blocked from '+[x,z]+' at '+[c.x,c.z]);
        };
        // The end stall on the 康怡居 gate apron is perpendicular to the
        // gate drive. Back out gently before turning south onto 18.
        // The reoriented median stall at 619 can leave nose first onto 17.
        const plan=x===-159.35&&z===494.07?[[10,-.55,0],[15,-.55,-.4],[12,0,-.4],[9,0,-1]]:
          north&&z===495.1?[]:
          north?[[28,-.6,0],[45,-.6,-1],[11,0,-1],[10,0,0]]:
          [[23,-.6,0],[22,-.6,-side],[11,0,-side],[10,0,side]];
        for(const [n,g,u] of plan)
          for(let i=0;i<n;i++)step(g,u);
        const target=north?lane.x:Math.max(-152,Math.min(-151,lane.x));
        const heading=north?2*Math.PI:Math.PI,dir=north?-1:1;
        // Drive clear of the zebra and the paired median openings.
        const stop=north?Math.min(z-9,z<163?143:z>=493&&z<510?471:Infinity):z+9;
        for(let j=0;j<230;j++){
          const desired=heading+Math.atan2(dir*(c.x-target),5);
          const steer=Math.max(-1,Math.min(1,2.6*(desired-c.h)-.4*c.steer));
          step(dir*(stop-c.z)>0?.24:0,steer);
          if(!c.v)break;
        }
        const end=player.on;
        if(c.v||dir*(c.z-stop)<0||end?.r!==lane.r||end.e>=-1.15||Math.abs(c.h-heading)>=.25||!driving.exit(player))
          throw Error('Missed '+lane.r.i+' from '+[x,z]+' at '+[c.x,c.z]);
        if(north){
          northbound++;
          northMin=Math.min(northMin,Math.hypot(c.x-x,c.z-z));
        }else min=Math.min(min,Math.hypot(c.x-x,c.z-z));
        t.taken=false;ride.indexCar(thingH,t);
        inspected++;
      }
      ride.render();
      return {quality:ride.quality,inspected,northbound,min,northMin,gl:ride.R.getContext().getError()};
    });
    console.log(report);
    assert.equal(report.quality,quality);
    assert.equal(report.inspected,433);
    assert.equal(report.northbound,180);
    assert.equal(report.gl,0);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
(async()=>{await audit(false);await audit(true)})().catch(e=>{console.error(e);process.exitCode=1});
