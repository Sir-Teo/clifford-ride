// Serve the project, then run with WEBKIT=1 or CHROMIUM_PATH=... . The first
// pass also works with WebGL disabled. Set RIDE_CHECK=1 for actual GPU boots.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const root=process.env.RIDE_URL||'http://127.0.0.1:8791/';
(async()=>{
  const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH,args:process.env.RIDE_CHECK?[]:['--disable-webgl']});
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,
      hasTouch:true,deviceScaleFactor:3,reducedMotion:'reduce'});
    p.setDefaultTimeout(100000);
    const errors=[],requests=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>requests.push(r.url()));
    await p.route('https://fonts.googleapis.com/**',r=>r.abort());
    const pos=()=>new URL(p.url()).hash.slice(1).split('/');
    const ready=()=>p.waitForSelector('#load',{state:'detached'});
    const moved=()=>p.waitForTimeout(320);
    await p.goto(root+'?quality=explore');
    await ready();
    const home=pos();
    assert.equal(home[0],'explore');
    await p.keyboard.press('ArrowRight');
    await moved();
    assert.ok(+pos()[1]>+home[1]);
    await p.tap('#mapIn');await moved();
    assert.ok(+pos()[3]>+home[3]);
    await p.tap('#recenter');await moved();assert.deepEqual(pos(),home);
    // Observe the existing display canvas. A steady pan reuses one small
    // backing, and a stationary bike only needs its DOM arrow to rotate.
    await p.evaluate(()=>{
      const g=document.getElementById('view').getContext('2d');
      const copy=g.drawImage,fill=g.fillRect;
      const motion=window.motion={layers:new Set(),copies:0,area:0,draws:0};
      g.drawImage=function(layer,...args){
        motion.layers.add(layer);
        motion.area=Math.max(motion.area,layer.width*layer.height);
        motion.copies++;
        return copy.call(this,layer,...args);
      };
      g.fillRect=function(...args){motion.draws++;return fill.apply(this,args)};
    });
    const drag=async()=>{
      await p.mouse.move(200,350);
      await p.mouse.down();await p.mouse.move(188,362,{steps:2});
      await p.waitForFunction(()=>motion.copies>0);
      await p.mouse.move(175,375,{steps:2});
      await p.waitForFunction(()=>motion.copies>1);
      await p.mouse.up();await moved();
    };
    await drag();
    assert.equal(await p.evaluate(()=>motion.layers.size),1);
    assert.ok(await p.evaluate(()=>motion.area<=3000000&&[...motion.layers].every(a=>!a.width&&!a.height)));
    assert.ok(+pos()[1]>+home[1]&&+pos()[2]<+home[2]);
    // Changing scale should repaint vectors without another backing.
    await p.evaluate(async()=>{
      const view=document.getElementById('view');
      for(let i=0;i<6;i++){
        view.dispatchEvent(new WheelEvent('wheel',{clientX:160,clientY:315,deltaY:-20,cancelable:true}));
        await new Promise(requestAnimationFrame);
      }
    });
    await moved();
    assert.ok(+pos()[3]>+home[3]);
    assert.equal(await p.evaluate(()=>motion.layers.size),1);
    await p.tap('#exploreLang');
    assert.equal(await p.textContent('#rideHere span'),'三维步行');
    await p.fill('#mapSearch','千色园');
    await p.locator('#matches button').first().tap();
    assert.equal(await p.textContent('#locName'),'千色园');
    assert(await p.evaluate(()=>document.getElementById('mapPhoto').closest('.mapDock')!==null));
    await p.tap('#mapPlan');
    assert.equal(await p.isVisible('#explorer'),false);
    assert.equal(await p.locator('dialog:visible,[role=dialog]:visible').count(),0);
    assert.equal(await p.locator('#tripFrom option').count(),20);
    await p.tap('#closePlan');
    await p.tap('#exploreLang');
    for(const [query,title,zone] of [
      ['福华十一街','Fuhua 11th Street','Zone C'],
      ['福临十一街','Fulin 11th Street','Zone B'],
      ['福祥十一街','Fuxiang 11th Street','Zone A']
    ]){
      await p.fill('#mapSearch',query);
      await p.keyboard.press('Enter');
      assert.equal(await p.textContent('#locName'),title);
      assert.equal(await p.textContent('#locDetail'),zone);
      await p.tap('#mapCycle');
      await p.waitForSelector('#bikeAim');
      assert.equal(await p.textContent('#locName'),title);
      await p.tap('#mapCycle');await moved();
    }
    // Preserve the row in a narrow map card, including both copies
    // of the disputed number. Each walk starts beside its own path.
    for(const [name,label,x,z] of [
      ['康怡居三街12号','Kangyi 3rd St · 12',-290.415,606.4],
      ['Kangyi 6-6 North','Kangyi 6-6 North',-420.589,480.915],
      ['康怡六街6栋（南排）','Kangyi 6-6 South',-420.010,483.111],
      ['Diewu 7-11','Diewu 7th St · 11',-390.693,403.609],
      ['蝶舞八街2栋','Diewu 8th St · 2',-183.322,269.55],
      ['蝶舞轩九街20号','Diewu 9th St · 20',-389.5,185.422]
    ]){
      await p.fill('#mapSearch',name);
      await p.keyboard.press('Enter');
      assert.equal(await p.textContent('#locName'),label);
      if(label.includes('6-6'))assert.match(await p.textContent('#locDetail'),/Shared number/);
      assert(await p.evaluate(()=>['locName','locDetail'].every(id=>{
        const el=document.getElementById(id);
        return el.scrollWidth<=el.clientWidth;
      })));
      await p.tap('#mapCycle');
      await p.waitForSelector('#bikeAim');
      assert(Math.abs(+pos()[1]-x)<.03&&Math.abs(+pos()[2]-z)<.03);
      await p.tap('#mapCycle');await moved();
    }
    // 六街 is divided by the kettle island. A western address must
    // start on the private path west of the fountain.
    for(const [name,label,x,z] of [
      ['Qingyi 6-12','Qingyi 6th Street · Block 12',-386.145,-248.12],
      ['青怡六街8栋','Qingyi 6th Street · Block 8',-253.1,-246.5],
      ['青怡七街12栋','Qingyi 7th Street · Block 12',-292.471,-325.952]
    ]){
      await p.fill('#mapSearch',name);
      await p.keyboard.press('Enter');
      assert.equal(await p.textContent('#locName'),label);
      await p.tap('#mapCycle');
      await p.waitForSelector('#bikeAim');
      assert(Math.abs(+pos()[1]-x)<.03&&Math.abs(+pos()[2]-z)<.03);
      await p.tap('#mapCycle');await moved();
    }
    await p.fill('#mapSearch','山泉居三街');
    const third=p.locator('#matches button');
    assert.equal(await third.count(),2);
    await third.filter({hasText:'West'}).tap();
    assert.equal(await p.textContent('#locName'),'Spring Garden 3rd Street · West');
    await p.tap('#mapCycle');
    await p.waitForSelector('#bikeAim');
    assert(Math.abs(+pos()[1]+1251.49)<.02&&Math.abs(+pos()[2]-61.7)<.02);
    await p.tap('#mapCycle');await moved();
    // Both sides of the drive have a Ninth Street sign. The western
    // garden connects to the new climb and has its own map-bike start.
    await p.fill('#mapSearch','山泉居九街');
    const ninth=p.locator('#matches button');
    assert.equal(await ninth.count(),2);
    await ninth.filter({hasText:'West'}).tap();
    assert.equal(await p.textContent('#locName'),'Spring Garden 9th Street · West');
    await p.tap('#mapCycle');
    await p.waitForSelector('#bikeAim');
    assert(Math.abs(+pos()[1]+1219.1)<.02&&Math.abs(+pos()[2]-357)<.02);
    await p.tap('#mapCycle');await moved();
    await p.fill('#mapSearch','Luyi 18');
    await p.keyboard.press('Enter');
    assert.equal(await p.textContent('#locName'),'Lüyi 18th Street');
    const here=pos();
    await p.tap('#mapCycle');
    await p.waitForSelector('#bikeAim');
    assert.equal(await p.textContent('#rideHere span'),'3D walk');
    assert.equal(await p.isVisible('#mapAim'),false);
    await moved();
    const before=await p.evaluate(()=>[motion.copies,motion.draws]);
    await p.keyboard.down('Shift');await moved();await p.keyboard.up('Shift');
    assert.deepEqual(await p.evaluate(()=>[motion.copies,motion.draws]),before);
    await p.tap('#mapCycle');await moved();
    assert.deepEqual(pos(),here);
    await p.tap('#mapCycle');
    const startX=+pos()[1];
    await p.mouse.move(110,500);await p.mouse.down();await p.mouse.move(170,500,{steps:4});
    await p.waitForFunction(()=>document.getElementById('locDetail').textContent.startsWith('4.2 m/s'));
    await moved();
    await p.mouse.up();
    await p.waitForFunction(()=>document.getElementById('locDetail').textContent.startsWith('0.0 m/s'));
    await p.waitForFunction(x=>Number(location.hash.split('/')[1])>x+.1,startX,{timeout:3000});
    await p.keyboard.down('ArrowLeft');
    await p.waitForFunction(()=>document.getElementById('locDetail').textContent.startsWith('1.8 m/s'));
    await p.keyboard.down('Shift');
    await p.waitForFunction(()=>document.getElementById('locDetail').textContent.startsWith('4.2 m/s'));
    await p.keyboard.up('Shift');
    await p.keyboard.up('ArrowLeft');
    await p.waitForFunction(()=>document.getElementById('locDetail').textContent.startsWith('0.0 m/s'));
    await p.keyboard.press('Escape');await moved();
    assert.equal(await p.isVisible('#bikeAim'),false);
    assert.equal(pos()[3],here[3]);
    await p.fill('#mapSearch','Luyi 18');
    await p.keyboard.press('Enter');
    assert.deepEqual(pos(),here);
    for(const [width,height] of [[320,568],[844,390],[390,844]]){
      await p.setViewportSize({width,height});await moved();
      assert.equal(await p.evaluate(()=>[...document.querySelectorAll('#explorer .panel')]
        .every(e=>{const b=e.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight})),true);
    }
    await p.reload();await ready();
    assert.deepEqual(pos(),here);
    assert.equal(await p.textContent('#locName'),'Lüyi 18th Street');
    await p.fill('#mapSearch','No. 2');
    await p.keyboard.press('Enter');await moved();
    assert.match(await p.textContent('#locDetail'),/3 floors/);
    await p.evaluate(()=>location.hash='explore/157/-519/3.5');
    await moved();
    assert.equal(pos()[3],'3.50000');
    assert(!requests.some(u=>/world\.json|\/app\.js|three\.module|\/tex\/|\/models\//.test(u)));
    // Simulate the next launch of a WebKit tab whose process was killed.
    await p.evaluate(()=>sessionStorage.setItem('clifford-ride-active','#explore/82/-188/2.4'));
    await p.goto(root+'?quality=compact#bike/82/-188/0');await ready();
    assert.deepEqual(pos(),['explore','82.000','-188.000','2.40000']);
    assert(!requests.some(u=>u.includes('/app.js')));
    assert.equal(await p.isVisible('#mapNotice'),true);
    // A camera can die during assembly, before the first active checkpoint.
    // Use the real building button and recover to the street eye, not the roof.
    await p.fill('#mapSearch','No. 2');
    await p.keyboard.press('Enter');
    await p.evaluate(()=>sessionStorage.setItem('clifford-ride-compact-pending','1'));
    await p.tap('#mapPhoto');
    await p.waitForFunction(()=>document.getElementById('locName').textContent==='Street · No. 2');
    await ready();
    const streetEye=['explore','215.814','-518.220','5.00000'];
    assert.deepEqual(pos(),streetEye);
    assert.equal(await p.evaluate(()=>document.body.dataset.mapRecovery),'interrupted');
    assert.equal(await p.evaluate(()=>sessionStorage.getItem('clifford-camera-origin')),null);
    assert.equal(await p.isVisible('#mapPhoto'),true);
    assert(!requests.some(u=>u.includes('/app.js')));
    if(!process.env.RIDE_CHECK&&!process.env.WEBKIT){
      await p.tap('#mapPhoto');
      await p.waitForFunction(()=>document.body.dataset.mapRecovery==='no-webgl');
      await ready();
      assert.deepEqual(pos(),streetEye);
      assert.equal(await p.textContent('#locName'),'Street · No. 2');
      assert.equal(await p.isVisible('#mapPhoto'),false);
      assert.equal(await p.isVisible('#mapCycle'),true);
      assert.equal(await p.evaluate(()=>sessionStorage.getItem('clifford-camera-origin')),null);
      await p.reload();await ready();
      await p.fill('#mapSearch','Qianse');
      await p.keyboard.press('Enter');
      await p.tap('#rideHere');await p.waitForSelector('#bikeAim');
      assert.match(await p.textContent('#mapNotice'),/3D unavailable/);
      assert(Math.abs(+pos()[1]-114.48)<.1);
      assert.equal(await p.isVisible('#rideHere'),false);
      await p.tap('#mapCycle');
      await p.keyboard.press('r');
      assert.equal(await p.isVisible('#bikeAim'),true);
      assert(!requests.some(u=>u.includes('/app.js')));
    }
    if(process.env.RIDE_CHECK){
      await p.fill('#mapSearch','#terrace');
      await p.keyboard.press('Enter');await moved();
      const camera=pos();
      await p.tap('#mapPhoto');
      await p.waitForSelector('#gardenRide');await ready();
      assert.equal(await p.inputValue('#gardenFacing'),'#terrace');
      assert.equal(await p.evaluate(()=>document.body.dataset.mapRecovery),undefined);
      await p.touchscreen.tap(190,410);
      assert.equal(await p.isVisible('#tools'),false);
      assert.equal(await p.evaluate(()=>ride.mode),'air');
      await p.touchscreen.tap(190,410);await p.tap('#bExplore');
      await p.waitForSelector('#mapPhoto');
      assert.deepEqual(pos(),camera);
      assert.equal(await p.textContent('#locName'),'Balcony · Gate');
      assert.equal(await p.evaluate(()=>sessionStorage.getItem('clifford-camera-origin')),null);
      // The model camera looks back at the shore from beyond the rail.
      // Returning to the map must keep the camera eye, not the orbit pivot.
      await p.fill('#mapSearch','#sails');
      await p.keyboard.press('Enter');await moved();
      const sails=pos();
      assert.deepEqual(sails.slice(1,3),['370.000','790.000']);
      await p.tap('#mapPhoto');
      await p.waitForSelector('#gardenRide');await ready();
      assert.equal(await p.inputValue('#gardenFacing'),'#sails');
      await p.tap('#bExplore');
      await p.waitForSelector('#mapPhoto');await ready();
      assert.deepEqual(pos(),sails);
      assert.equal(await p.textContent('#locName'),'South bank · Twin sails');
      await p.tap('#mapCycle');
      await p.waitForSelector('#bikeAim');
      assert.deepEqual(pos().slice(1,3),['384.000','864.280']);
      await p.tap('#mapCycle');
      await p.fill('#mapSearch','Qianse');
      await p.keyboard.press('Enter');await moved();
      await p.tap('#mapCycle');
      const zoom=pos()[3];
      assert(Math.abs(+pos()[1]-114.48)<.1);
      await p.tap('#rideHere');
      await p.waitForSelector('#bPause');await ready();
      const [mode,x,z,quality]=await p.evaluate(()=>[ride.mode,ride.bike.x,ride.bike.z,ride.quality]);
      assert.deepEqual([mode,quality],['ride','compact']);
      assert(Math.abs(x-114.48)<.1&&Math.abs(z+525.7)<.1);
      await p.tap('#bPause');await p.tap('#tab-photo');await p.tap('#pzFlat');
      await p.waitForSelector('#rideHere');
      const [tag,X,Z,S]=pos();
      assert.equal(tag,'explore');
      assert(Math.abs(X-x)<.1&&Math.abs(Z-z)<.1);
      assert.equal(S,zoom);
      await p.tap('#mapAir');await p.waitForSelector('#bRideHere');await ready();
      assert.equal(await p.evaluate(()=>ride.mode),'air');
      const air=()=>p.evaluate(()=>[ride.goal.x,ride.goal.z,ride.goal.d,ride.goal.p,ride.mode]);
      const here3D=await air();
      await p.touchscreen.tap(250,440);
      const centred=await air();
      assert.ok(centred[0]>here3D[0]+1);
      assert.equal(centred[4],'air');
      await p.tap('#airTilt');await p.tap('#airIn');
      const overhead=await air();
      assert.ok(overhead[2]<centred[2]&&overhead[3]>1.5);
      assert.deepEqual(overhead.slice(0,2),centred.slice(0,2));
      await p.tap('#bRideHere');await p.waitForFunction(()=>ride.mode==='ride');
      assert.equal(await p.isVisible('#airTools'),false);
      await p.tap('#bPause');await p.tap('#pzAir');await p.waitForSelector('#airNorth');
      assert.equal(await p.textContent('#airTilt'),'Top');
      await p.tap('#airNorth');
      assert.ok(await p.evaluate(()=>Math.cos(ride.goal.yaw)>.999));
      await p.tap('#bRideHere');await p.waitForFunction(()=>ride.mode==='ride');
      assert.equal(await p.evaluate(()=>ride.R.getContext().getError()),0);
    }
    assert.deepEqual(errors,[]);
    console.log('Free map, search, planner, recovery and controls passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
