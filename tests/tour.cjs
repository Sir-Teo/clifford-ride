// Run "node tests/tour.cjs" with Playwright installed and the game served
// on localhost:8791. This tests the actual simulation, not graphics or FPS.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');

async function test() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader']
  });
  try {
    const page = await browser.newPage({
      viewport: {width:390,height:844}, hasTouch:true, isMobile:true,
      reducedMotion:'reduce'
    });
    page.setDefaultTimeout(120000);
    const errors = [];
    page.on('pageerror',e => errors.push(e.message));
    const hold=() => {
      // Suppress draw submission. Hold the game clock and advance explicitly.
      const gl = WebGL2RenderingContext.prototype;
      for (const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']) {
        gl[name] = () => {};
      }
      const raf = window.requestAnimationFrame;
      window.requestAnimationFrame = fn => fn.name==='frame' ? 0 : raf(fn);
      let seed=66;
      Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    };
    const singleFile=process.env.RIDE_HTML;
    if(singleFile){
      await page.context().setOffline(true);
      page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Unexpected request '+r.url())});
      await page.evaluate(hold);
      await page.setContent(require('node:fs').readFileSync(singleFile,'utf8'),{timeout:240000});
    }else{
      await page.addInitScript(hold);
      await page.goto(process.env.RIDE_URL || 'http://127.0.0.1:8791/');
    }
    await page.waitForFunction(() => !document.getElementById('load') ||
      document.getElementById('load').classList.contains('failed'),null,{timeout:360000});
    assert.equal(await page.locator('#load').count(),0,'Boot failed');
    const ids=await page.evaluate(()=>window.ride.finds.list.map(item=>item.id));
    assert.equal(ids.length,483);
    assert.equal(new Set(ids).size,ids.length);
    assert(ids.includes('p育英小学'));
    assert(ids.includes('p广州番禺区毓贤学校'));
    const cta=page.locator('#bTour');
    await cta.tap();
    const step=async (frames=1) => page.evaluate(n=>{
      for(let i=0;i<n;i++)window.ride.tick(.05);
    },frames);
    const cruise=page.locator('#bCruise');
    const state=()=>page.locator('#journey').getAttribute('data-state');
    await step(2);
    assert.equal(await state(),'riding');
    assert.equal(await cruise.getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('#bTime').textContent(),'Sunset');
    await page.keyboard.down('a');
    await step(1);
    await page.keyboard.up('a');
    assert.equal(await cruise.getAttribute('aria-pressed'),'false');
    await cruise.tap();
    assert.equal(await cruise.getAttribute('aria-pressed'),'true');
    await page.keyboard.down('s');
    await step();
    await page.keyboard.up('s');
    assert.equal(await cruise.getAttribute('aria-pressed'),'false');
    await page.keyboard.press('c');
    assert.equal(await cruise.getAttribute('aria-pressed'),'true');
    await page.keyboard.press('m');
    await step(2);
    assert.equal(await state(),null);
    assert(await cta.isVisible());
    for(let i=0;i<3;i++){
      if(i>0){
        await page.keyboard.press('m');
        await step(2);
      }
      if(i===0){
        await page.locator('#bSchool').tap();
        await step(2);
        assert.equal(await page.locator('#bTime').textContent(),'Morning');
        const school=await page.evaluate(()=>{
          const {bike,tick}=window.ride, cues=new Set(), roads=new Set();
          const status=document.getElementById('journey');
          let jump=0,edge=-Infinity,steps=0;
          while(steps<4500 && status.dataset.state==='riding'){
            const {x,z}=bike;
            tick(.05);
            steps++;
            jump=Math.max(jump,Math.hypot(bike.x-x,bike.z-z));
            edge=Math.max(edge,bike.on.e);
            roads.add(bike.on.r.i);
            cues.add(document.getElementById('tourCue').textContent);
          }
          return {x:bike.x,z:bike.z,speed:bike.v,jump,edge,seconds:steps*.05,roads:[...roads],cues:[...cues]};
        });
        console.log('Morning',school);
        assert.equal(await state(),'arrived');
        assert(school.edge<.4 && school.jump<1 && school.speed===0);
        for(const id of [8,120,569,11,192])assert(school.roads.includes(id));
        for(const cue of ['First exit','Right on Xueyuan Rd','School on left'])assert(school.cues.includes(cue));
        assert(Math.hypot(school.x-237,school.z+156)<3);
        await step(220);
        assert.equal(await state(),'arrived');
        assert.equal(await page.locator('#bLake').textContent(),'Continue to lake');
        await page.locator('#bLake').tap();
        assert.equal(await state(),'riding');
        assert.equal(await page.locator('#bTime').textContent(),'Sunset');
        assert.deepEqual(await page.evaluate(()=>[window.ride.bike.x,window.ride.bike.z]),[school.x,school.z]);
      }else await cta.tap();
      await step(2);
      const trip=await page.evaluate(() => {
        const {bike,tick}=window.ride;
        const status=document.getElementById('journey');
        const cues=new Set();
        let jump=0, seconds=0;
        for(let i=0;i<3600 && status.dataset.state==='riding';i++){
          const {x,z}=bike;
          tick(.05);
          seconds=(i+1)*.05;
          jump=Math.max(jump,Math.hypot(bike.x-x,bike.z-z));
          cues.add(document.getElementById('tourCue').textContent);
        }
        return {x:bike.x,z:bike.z,speed:bike.v,jump,seconds,cues:[...cues]};
      });
      console.log('Trip',i+1,trip);
      assert.equal(await state(),'arrived');
      assert(trip.cues.includes('Straight across'));
      assert(trip.cues.includes('Lake on the left'));
      assert(Math.hypot(trip.x-238,trip.z-553)<8);
      assert.equal(trip.speed,0);
      assert(trip.jump<1,'Unexpected repositioning');
      assert.equal(await cruise.getAttribute('aria-pressed'),'false');
      const view=page.locator('#bLake');
      assert(await view.isVisible());
      if(i===0) {
        await view.tap();
        await step(2);
        const camera=await page.evaluate(()=>[window.ride.mode,window.ride.lk.x,window.ride.lk.z]);
        assert.deepEqual(camera,['air',425,607]);
        await page.locator('#bMap').tap();
        await step(2);
        const bike=await page.evaluate(()=>[window.ride.mode,window.ride.bike.x,window.ride.bike.z]);
        assert.deepEqual(bike,['ride',trip.x,trip.z]);
      } else await step(205);
      assert(!(await view.isVisible()));
      assert.equal(await state(),null);
    }
    // A new trip must not affect a later free ride from Places.
    await page.locator('#bMap').tap();
    await step(2);
    await page.locator('#bMore').tap();
    await page.locator('#bLang').tap();
    assert.match(await cta.textContent(),/祈福湖/);
    assert.match(await page.locator('#bSchool').textContent(),/正门到学校/);
    await cta.tap();
    await step(2);
    assert.equal(await page.locator('#tourCue').textContent(),'前往祈福湖');
    await page.locator('#bMap').tap();
    await step(2);
    await page.locator('#bPlaces').tap();
    const places=page.locator('#placeList button');
    assert.equal(await places.count(),19);
    await places.filter({hasText:'Clifford School'}).tap();
    await step(2);
    assert.equal(await state(),null);
    assert.equal(await page.locator('#street').textContent(),'学院路');
    assert.equal(await cruise.getAttribute('aria-pressed'),'false');
    await cruise.tap();
    assert.equal(await cruise.getAttribute('aria-pressed'),'true');
    assert.equal(await cruise.textContent(),'自动骑行');
    await page.locator('#bMore').tap();
    await page.locator('#bPause').tap();
    assert(await page.locator('#pause').isVisible());
    assert(await page.locator('#tools').evaluate(el=>el.inert));
    await page.keyboard.press('Escape');
    assert(!(await page.locator('#tools').evaluate(el=>el.inert)));
    // Exercise the controls on every start, including rows below the fold.
    const starts=new Set();
    for(let i=0;i<19;i++) {
      await page.locator('#bMap').tap();
      await step(2);
      await page.locator('#bPlaces').tap();
      await places.nth(i).tap();
      await step(2);
      const pose=await page.evaluate(()=>{
        const {mode,bike}=window.ride;
        return {mode,x:bike.x,z:bike.z,edge:bike.on?.e};
      });
      assert.equal(pose.mode,'ride');
      assert(pose.edge<0,'Start '+i+' should land on pavement');
      starts.add([pose.x,pose.z].join(','));
      assert.equal(await cruise.getAttribute('aria-pressed'),'false');
      await cruise.tap();
      await step(80);
      assert.equal(await cruise.getAttribute('aria-pressed'),'true');
      const displacement=await page.evaluate(({x,z})=>
        Math.hypot(window.ride.bike.x-x,window.ride.bike.z-z),pose);
      assert(displacement>1,'Stalled at start '+i);
    }
    assert.equal(starts.size,19);
    console.log(starts.size,'distinct starts passed');
    // Isolate one pedestrian at each end of Xueyuan Road. The same
    // crowd and driving code runs as in the game, including the stop lamps.
    const crossing=await page.evaluate(async path=>{
      const W=await import(path);
      const {bike,veh,life,tick,setCruise,S}=ride;
      const r=W.roads[192],walker=life.people[2],bus=veh.find(f=>f.bus),car=veh[0];
      const lamp=S.children.filter(m=>m.geometry?.attributes.brake)[8].geometry.attributes.brake;
      for(const p of life.people)life.zebras.release(p);
      life.people.splice(0,life.people.length,walker);
      veh.length=0;
      const walk=(d,dir)=>{
        Object.assign(walker,{r,d,dir,side:-1,x:null,wall:0,out:0,v:1.25,sp:1.25});
      };
      // Pedal north in Cruise. Wait outside the near edge, then resume.
      setCruise(false);
      Object.assign(bike,{x:242.5,z:-552.3,h:0,v:5,st:0,lean:0});
      walk(9,1);
      setCruise(true);
      let bikeWait=0,bikeGap=100;
      for(let i=0;i<355;i++){
        tick(.05);
        if(walker.cross?.started){
          bikeGap=Math.min(bikeGap,bike.z+579.8-1);
          if(bike.v===0)bikeWait+=.05;
        }
      }
      const resumed=bike.v;
      setCruise(false);
      Object.assign(bike,{x:240.4,z:366,h:0,v:0,st:0,lean:0});
      // Send the bus south to the other crossing.
      walk(r.len-9,-1);
      Object.assign(bus,{r,d:r.len-38,dir:1,h:0,v:6,x:null,braking:0,wait:0});
      Object.assign(car,{r,d:r.len-57,dir:1,h:0,v:7,sp:8,x:null,braking:0,wait:0});
      veh.push(bus,car);
      let busGap=100,busWait=0,dark=0,queueGap=100;
      for(let i=0;i<340;i++){
        tick(.05);
        if(walker.cross?.started){
          queueGap=Math.min(queueGap,bus.z-car.z-5.3-2.5);
          busGap=Math.min(busGap,359.4-bus.z-5.3);
          if(bus.v<.05)busWait+=.05;
          if(bus.v<3 && !lamp.getX(bus.i))dark++;
        }
      }
      return {bikeWait,bikeGap,resumed,busWait,busGap,dark,busSpeed:bus.v,queueGap,carSpeed:car.v,active:life.zebras.active.length};
    },singleFile?'ride/world.js':'./world.js');
    console.log('Crossings',crossing);
    assert(crossing.bikeGap>=1.6 && crossing.bikeWait>2 && crossing.resumed>1);
    assert(crossing.busGap>=1.6 && crossing.busWait>2 && crossing.busSpeed>1);
    assert(crossing.queueGap>.8 && crossing.queueGap<3 && crossing.carSpeed>1);
    assert.equal(crossing.dark,0);
    assert.equal(crossing.active,0);
    assert.deepEqual(errors,[]);
  } finally {
    await browser.close();
  }
}
test().catch(error=>{console.error(error);process.exitCode=1});
