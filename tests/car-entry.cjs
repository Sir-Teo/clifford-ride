// Two real west-facing bays on 海晴居 road 458. Control the clock and
// schedule two live traffic cars. Never reposition the walker or parked fleet.
// Run once normally (full Chromium) and once with WEBKIT=1 (touch compact).
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const touch=!!process.env.WEBKIT,quality=touch?'compact':'full',out=process.env.SHOTS;
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
(async()=>{
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  url.searchParams.set('quality',quality);
  url.hash='bike/-622.4/251.64/1.57';
  const browser=await (touch?webkit:chromium).launch(touch?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1060,height:642},
      hasTouch:touch,isMobile:touch,reducedMotion:'reduce',locale:'en-US'});
    const errors=[],navigations=[];
    p.setDefaultTimeout(300000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(r.isNavigationRequest())navigations.push(r.url())});
    p.on('console',m=>{if(m.type()==='error'&&/shader|WebGL|THREE/.test(m.text()))errors.push(m.text().slice(0,210))});
    await p.addInitScript(()=>{
      const frame=requestAnimationFrame;
      window.requestAnimationFrame=fn=>fn.name==='frame'?0:frame(fn);
    });
    await p.goto(url.href,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'));
    assert.equal(await p.evaluate(()=>{window.scene=ride.S;return ride.quality}),quality);
    const state=async(n=0,name)=> {
      const s=await p.evaluate(n=>{
        const {player:b,driving:d,R,cam}=ride;
        for(let i=0;i<n;i++)ride.tick(.05);
        ride.render();
        const gl=R.getContext();
        if(ride.S!==window.scene||gl.isContextLost()||gl.getError()||!cam.position.toArray().every(Number.isFinite))
          throw Error('Scene, graphics or camera failure');
        const c=d.active?d.car:d.nearby(b);
        return {active:d.active,x:b.x,z:b.z,h:b.h,v:b.v,label:document.querySelector('#bDrive:not([hidden])')?.textContent??'',
          car:c&&{x:c.x,z:c.z,h:c.h,k:c.k,v:c.v,traffic:!!c.traffic}};
      },n);
      if(name&&out)await p.screenshot({path:out+'/entry-'+quality+'-'+name+'.jpg',quality:85});
      return s;
    };
    const walk=(path,face)=>p.evaluate(({path,face})=>{
      const {key,tick,player:b}=ride;
      if(ride.driving.active)throw Error('Still in car');
      for(const [x,z] of path){
        key.w=key.shift=1;
        for(let i=0;i<200;i++){
          const d=Math.hypot(x-b.x,z-b.z);if(d<.01)break;
          b.h=Math.atan2(x-b.x,b.z-z);tick(Math.min(.05,d/5.4));
        }
        key.w=key.shift=0;
        if(Math.hypot(x-b.x,z-b.z)>.05)throw Error('Blocked at '+[b.x,b.z]+' walking to '+[x,z]);
      }
      b.h=Math.atan2(face.x-b.x,b.z-face.z);
    },{path,face});
    const toggle=()=>touch?p.locator('#bDrive').tap():p.keyboard.press('f');
    const point=(x,y)=>touch?p.touchscreen.tap(x,y):p.mouse.click(x,y);
    const enter=async(spot,name)=>{
      const s=await state(0),c=s.car;
      assert.ok(!s.active&&c&&gap(c,spot)<.05&&gap(s,c)<3.91,JSON.stringify({s,spot}));
      assert.equal(s.label,'Get in');
      if(name==='first'){
        // A tap outside the car must not invoke the quick-start car.
        await point(36,70);
        assert.equal((await state(0)).active,false);
        if(touch)await point(347,543);
        else await point(795,383);
      }else if(name==='traffic'){
        // Project the passing car's front quarter. The phone and
        // desktop use different traffic bodies and camera framing.
        const [x,y]=await p.evaluate(({x,z,h})=>{
          const {cam,player}=ride;
          const q=cam.position.clone().set(x+Math.sin(h),player.y+.68,z-Math.cos(h)).project(cam);
          return [innerWidth*(1+q.x)/2,innerHeight*(1-q.y)/2];
        },c);
        await point(x,y);
      }else await toggle();
      const t=await state(0);
      assert.ok(t.active&&gap(t,c)<.01&&Math.cos(t.h-c.h)>.999,JSON.stringify({s,t}));
      assert.equal(t.car.k,c.k);
      assert.equal(t.label,'Get out');
      if(c.traffic)assert.equal((await actor()).x,null);
      await state(3,name);
      return t.car;
    };
    const exit=async()=>{
      await toggle();
      const s=await state(3);
      assert.ok(!s.active&&s.car&&gap(s.car,s)>1.25&&gap(s.car,s)<3.91,JSON.stringify(s));
      return s;
    };
    const pedal=async(id,key,n)=>{
      if(!touch){
        await p.keyboard.down(key);await state(n);await p.keyboard.up(key);
      }else{
        // Hold during an actual WebKit touch while the simulation advances.
        await p.evaluate(([id,n])=>document.getElementById(id).addEventListener('pointerdown',e=>{
          if(e.pointerType!=='touch')throw Error('Expected touch pedal');
          for(let i=0;i<n;i++)ride.tick(.05);
        },{once:true}),[id,n]);
        await p.tap('#'+id);
      }
    };
    const traffic=(d,dir,v)=>p.evaluate(async({d,dir,v})=>{
      const W=await import('./world.js'),{resetTurns}=await import('./traffic-turns.js');
      const r=W.roads[458],f=ride.veh.find(f=>!f.bus&&f!==window.actor);
      const [x,z,tx,tz]=W.at(r,d),o=.23*r.w*dir;
      resetTurns(f);window.actor=f;
      Object.assign(f,{x:x-tz*o,z:z+tx*o,h:Math.atan2(tx*dir,tz*dir),d,dir,r,v});
      return {x:f.x,z:f.z};
    },{d,dir,v});
    const actor=()=>p.evaluate(()=>{const {x,z,v,batch:k,braking}=window.actor;return {x,z,v,k,braking}});
    const parked=spot=>p.evaluate(({x,z})=>{
      let count=0;
      ride.S.traverseVisible(o=>{
        // The windows are a second draw of the same car.
        if(!o.isInstancedMesh||!o.geometry.attributes.kind||o.material.transparent)return;
        const a=o.instanceMatrix.array;
        for(let j=0;j<16*o.count;j+=16)
          if(Math.hypot(a[j+12]-x,a[j+14]-z)<.05&&Math.hypot(a[j],a[j+1],a[j+2])>.1)count++;
      });
      return count;
    },spot);

    const first={x:-615.8,z:253.3},second={x:-616,z:242.2};
    // The button is there only beside a car.
    assert.equal((await state(8)).label,'');
    await walk([[-616.91,251.64]],first);
    await state(5,'approach');
    assert.equal(await parked(first),1);
    const a=await enter(first,'first');
    // Stop across the lane whatever the car's acceleration.
    // The handbrake takes off about 3.9 m/s in a second.
    for(let i=0;i<40;i++){
      const {x,v}=(await state(0)).car;
      if(x-v*v/7.8<first.x-4.9)break;
      await pedal('driveGas','w',1);
    }
    await pedal('driveBrake',' ',touch?9:40);
    const saved=(await state(4,'pullout')).car;
    assert.ok(saved.x<first.x-4.4&&Math.abs(saved.v)<.05,JSON.stringify(saved));
    assert.equal(await parked(first),0);
    const start=await traffic(42,1,5);
    await state(180,'yield');
    const stopped=await actor();
    assert.ok(gap(start,stopped)>7&&stopped.v<.2&&stopped.braking>0&&stopped.z>saved.z+3.5,JSON.stringify(stopped));
    await exit();
    // The driver's door is on the far side. Walk round the nose.
    await walk([[-624.4,254.6],[-624.4,249],[-620.7,240.5],[-616.9,240.5]],second);
    await state(5);
    const b=await enter(second,'second');
    assert.notEqual(a.k,b.k);
    assert.equal(await parked(saved),1);
    await exit();
    await walk([[-623.8,240.65],[-623.8,251.64],[saved.x,251.64]],saved);
    await state(5);
    const again=await enter(saved,'return');
    assert.equal(again.k,a.k);
    assert.ok(Math.cos(again.h-saved.h)>.999);
    assert.equal(await parked(saved),0);
    await exit();
    await walk([[-626.15,251.64],[-626.15,232.5],[-625.4,232.5]],{x:-624.7,z:230});
    const from=await traffic(83.5,-1,1.8);
    const approach=await state(4,'passing'),passing=await actor();
    assert.ok(gap(from,passing)>.01&&passing.v>0&&approach.car?.traffic,JSON.stringify({approach,passing}));
    // Advance the passing car beyond reach before the next HUD update.
    // A stale Get in tap must leave the walker in place.
    await p.evaluate(()=>{window.actor.z-=10});
    await toggle();
    const missed=await state(0);
    assert.ok(!missed.active&&missed.label===''&&gap(missed,approach)<.01,JSON.stringify({missed,approach}));
    // Reset the scheduled car to the same mark and catch it in motion.
    await p.evaluate(()=>{window.actor.x=window.actor.z=window.actor.r=null;window.actor=null});
    await traffic(83.5,-1,1.8);
    const next=await state(4),now=await actor();
    assert.ok(next.car?.traffic&&now.v>0);
    const live=await enter(now,'traffic');
    assert.equal(live.k,now.k);
    // It pulls up and its driver steps out before the door opens.
    assert.equal(live.v,0);
    await state(8);
    assert.equal(navigations.length,1);
    assert.deepEqual(errors,[]);
    console.log({quality,models:[a.k,b.k,again.k,live.k],pullout:gap(saved,first),yieldDistance:gap(saved,stopped),speed:live.v});
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
