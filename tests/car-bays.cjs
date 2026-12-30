// Audit the fitted parking rows on a local source server. This is a
// clearance test. tests/car-entry.cjs covers the live controls and AI.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
async function audit(touch){
  const quality=touch?'compact':'full';
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  url.searchParams.set('quality',quality);
  url.hash='campus/gardengate';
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
      const body=(await response.text()).replace('window.ride={','window.ride={indexCar,access,thingH,by,surf,blocked,clearFoot,viewHash,parsePosition,box:D.box,');
      await route.fulfill({response,body});
    });
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:150000});
    const report=await p.evaluate(survey=>{
      const {access,thingH,by,surf,blocked,clearFoot,driving,veh,viewHash,parsePosition,box}=ride;
      // Restore each original vehicle before inspecting the next bay.
      // Do not let a previous test park a second vehicle on that spot.
      for(const f of veh)f.x=null;
      access.leave=()=>{};
      const nearby=access.nearby;
      let cars=0,roof=0,pickups=0,handoff=0;
      const manoeuvres=survey?[]:undefined;
      const steps=[.01,...Array.from({length:survey?40:7},(_,i)=>(i+1)/10)];
      const noDoor=[],noExit=[],stuck=[],tight=[];
      const doors=[[1.6,0],[-1.6,0],[0,3.1],[0,-3.1],[1.48,1],[-1.48,1],
        [1.48,-1],[-1.48,-1],[.85,3.1],[-.85,3.1],[.85,-3.1],[-.85,-3.1]];
      for(const t of by[4].a){
        const {x,z,s}=t,sn=Math.sin(s),cs=Math.cos(s);
        const point=[x,z],player={x,z,h:Math.PI-s,dist:0,y:surf(x,z)};
        // Round-trip the real #drive URL (3 position and 5 heading
        // decimals). Require a parked match so a starter cannot mask a miss.
        const hash=viewHash('drive',x,z,player.h),pos=parsePosition(hash,box);
        if(!pos?.drive)throw Error('Invalid pickup '+hash);
        if(t.deckY!=null){
          if(driving.enter(player,pos,0,undefined,true))throw Error('Roof pickup '+hash);
          roof++;continue;
        }
        cars++;
        const reachable=doors.some(([side,along])=>{
          const X=x+cs*side+sn*along,Z=z-sn*side+cs*along;
          if(!clearFoot(X,Z,.3)||blocked(X,Z))return false;
          return nearby({x:X,z:Z,h:Math.atan2(x-X,Z-z),y:surf(X,Z)})?.parked===t;
        });
        if(!reachable)noDoor.push(point);
        if(!driving.enter(player,pos,0,undefined,true)||!t.taken||
           driving.car.x!==x||driving.car.z!==z||driving.car.h!==Math.PI-s)
          throw Error('Wrong pickup '+hash);
        pickups++;
        // Compare the actual parked triangle fit with the driving pose.
        // A cut hillside can be almost a metre above its parking surface.
        const j=16*t.slot,m=by[4].m,c=driving.car;
        handoff=Math.max(handoff,Math.abs(c.y-m[j+13]),Math.abs(c.pitch-Math.asin(m[j+9])),
          Math.abs(c.bank-Math.atan2(m[j+1],m[j+5])));
        let best=0,reverse=0,forward=0;
        for(const dir of [-1,1]){
          for(const step of steps){
            if(!driving.clear(x+step*dir*sn,z+step*dir*cs,player.h))break;
            if(dir<0)reverse=step;else forward=step;
            best=Math.max(best,step);
          }
          if(best===steps.at(-1))break;
        }
        if(survey&&best<4)manoeuvres.push({x,z,road:player.on?.r.i,reverse,forward});
        if(best<.5)stuck.push(point);
        else if(best<.7)tight.push([...point,best]);
        if(!driving.exit(player)){noExit.push(point);driving.park()}
        t.taken=false;
        ride.indexCar(thingH,t);
      }
      return {quality:ride.quality,cars,roof,pickups,handoff,stuck,tight,noExit,noDoor,manoeuvres};
    },!!process.env.BAY_REACH);
    console.log(JSON.stringify(report));
    assert.equal(report.quality,quality);
    assert(report.cars>=8491);
    assert.equal(report.pickups,report.cars);
    assert.equal(report.roof,63);
    assert(report.handoff<1e-6);
    assert.deepEqual(report.stuck,[]);
    assert.deepEqual(report.tight,[]);
    assert.deepEqual(report.noExit,[]);
    assert.deepEqual(report.noDoor,[]);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
(async()=>{await audit(false);await audit(true)})().catch(e=>{console.error(e);process.exitCode=1});
