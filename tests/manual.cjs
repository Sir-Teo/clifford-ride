// Run node tests/manual.cjs against the local server. Advance gameplay with a held clock.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');

async function test() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader', '--use-angle=swiftshader']
  });
  try {
    const page = await browser.newPage({
      viewport: {width:390,height:844}, hasTouch:true, isMobile:true,
      reducedMotion:'reduce'
    });
    const errors = [];
    page.on('pageerror',e => errors.push(e.message));
    const singleFile=process.env.RIDE_HTML;
    if(singleFile){
      await page.context().setOffline(true);
      page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Unexpected network request '+r.url())});
    }
    await page.route('https://fonts.googleapis.com/**',r=>r.abort());
    const hold=() => {
      // Suppress draw submission. Hold the game clock and advance explicitly.
      const gl = WebGL2RenderingContext.prototype;
      for (const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']) {
        gl[name] = () => {};
      }
      const raf = window.requestAnimationFrame;
      window.requestAnimationFrame = fn => fn.name==='frame' ? 0 : raf(fn);
      // Inspect the Web Audio lifecycle without changing the game module.
      window.contexts=[];
      window.AudioContext=class extends AudioContext {
        constructor(...args){
          super(...args);
          this.panners=0;
          window.contexts.push(this);
        }
        createStereoPanner(){this.panners++;return super.createStereoPanner()}
      };
      let seed=66;
      Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    };
    if(singleFile){
      await page.evaluate(hold);
      await page.evaluate(()=>location.hash='overview');
      await page.setContent(require('node:fs').readFileSync(singleFile,'utf8'),{timeout:120000});
    }else{
      await page.addInitScript(hold);
      await page.goto(new URL('#overview',process.env.RIDE_URL || 'http://127.0.0.1:8791/').href);
    }
    await page.waitForFunction(() => !document.getElementById('load') ||
      document.getElementById('load').classList.contains('failed'),null,{timeout:180000});
    assert.equal(await page.locator('#load').count(),0,'Boot failed '+errors.join(' ').slice(0,200));
    if(singleFile)assert.equal(await page.locator('#credits details').count(),2);
    const ids=await page.evaluate(()=>window.ride.finds.list.map(item=>item.id));
    assert.equal(ids.length,485);
    assert.equal(new Set(ids).size,ids.length);
    assert(ids.includes('p育英小学'));
    assert(ids.includes('p广州番禺区毓贤学校'));
    const el=id=>page.locator('#'+id);
    const step=(n=2)=>page.evaluate(n=>{for(let i=0;i<n;i++)ride.tick(.05)},n);
    // These checks need access to the same world module instance as the game.
    const sourceBuild=await page.evaluate(()=>performance.getEntriesByType('resource')
      .some(r=>r.name.endsWith('/world.js')));
    if(!singleFile&&sourceBuild){
      await step(1);
      const map=await page.evaluate(async()=>{
        const W=await import('./world.js');
        const {gardenSpaces,villas,replacedGardenBuilding}=await import('./garden-lane.js');
        const {mapFootprints}=await import('./ride-charts.js');
        const polygons=mapFootprints(W);
        const keys=new Set(polygons.map(p=>JSON.stringify(p)));
        const obsolete=W.D.buildings.filter(replacedGardenBuilding);
        // At the default estate camera the air batch is full. Custom cars
        // are appended after the export, beyond the old first-2600 cutoff.
        // Compact street and aerial batches have the same capacity. Only
        // the aerial one should be active at the default map camera.
        const active=ride.S.children.filter(m=>m.isInstancedMesh&&m.visible&&m.instanceMatrix.count===2600);
        if(active.length!==1||active[0].count!==2600)throw Error('Expected a single full aerial parking batch');
        const batch=active[0];
        const poses=batch.instanceMatrix.array;
        const parked=new Set();
        for(let i=0;i<batch.count;i++)
          parked.add(poses[i*16+12].toFixed(2)+','+poses[i*16+14].toFixed(2));
        return {
          villas:villas.length,
          plotted:villas.filter(v=>keys.has(JSON.stringify(v.p))).length,
          obsolete:obsolete.filter(b=>keys.has(JSON.stringify(W.pts(b[4])))).length,
          visible:gardenSpaces.filter(t=>parked.has(t.x.toFixed(2)+','+t.z.toFixed(2))).length,
          expected:gardenSpaces.length
        };
      });
      assert(map.villas>0&&map.expected>0);
      assert.equal(map.plotted,map.villas);
      assert.equal(map.obsolete,0);
      assert.equal(map.visible,map.expected);
    }
    assert.equal(await page.locator('#guidedRides,#bPlanner,#bCruise,#journey,#tip,#bLake').count(),0);
    assert.equal(await page.evaluate(()=>typeof ride.setCruise),'undefined');
    await el('bPlaces').tap();
    const rows=el('placeList').locator('button');
    assert.equal(await rows.count(),20);
    assert.equal(await rows.filter({hasText:'Qianse Garden'}).count(),1);
    await rows.filter({hasText:'Main gate'}).tap();
    await step();
    assert.equal(await page.evaluate(()=>ride.mode),'ride');
    const stopped=()=>page.evaluate(()=>[ride.bike.x,ride.bike.z,ride.bike.h,ride.bike.v]);
    const start=await stopped();
    await page.keyboard.press('c');
    await step(60);
    assert.deepEqual(await stopped(),start);
    await page.keyboard.press('t');
    await page.keyboard.press('t');
    await el('bPause').tap();
    await el('tab-sky').tap();
    assert.equal(await page.locator('.pzTime [aria-checked=true]').textContent(),'Night');
    assert.equal((await el('bRain').textContent()).trim(),'Rain');
    assert.equal(await el('bRain').getAttribute('aria-pressed'),'false');
    await el('bRain').tap();
    assert.equal(await el('bRain').getAttribute('aria-pressed'),'true');
    await el('resume').tap();
    await step(120);
    const wet=()=>page.evaluate(()=>[ride.weather.rain.value,ride.weather.wet.value,
      ride.S.getObjectByName('Rain').visible,ride.PO.out.showers.value,ride.weather.clock.value]);
    // The reduced-motion setting disables falling drops and moving ripples.
    assert.deepEqual(await wet(),[1,1,false,true,0]);
    const end=await page.evaluate(()=>[ride.bike.x,ride.bike.z]);
    await el('bPause').tap();
    await el('pzAir').tap();
    await step();
    assert.equal(await page.evaluate(()=>ride.mode),'air');
    assert.deepEqual(await wet(),[1,1,false,false,0]);
    const centre=await page.evaluate(()=>[ride.goal.x,ride.goal.z]);
    assert(Math.hypot(centre[0]-end[0],centre[1]-end[1])<8);
    await el('bPause').tap();
    await el('tab-set').tap();
    await el('bLang').tap();
    await el('resume').tap();
    await el('bMap').tap();
    await step();
    await page.keyboard.press('t');
    assert.equal(await page.evaluate(()=>ride.mode),'ride');
    assert.equal((await el('bRain').textContent()).trim(),'下雨');
    assert.deepEqual(await wet(),[1,1,false,true,0]);
    await page.keyboard.press('r');
    assert.equal(await el('bRain').getAttribute('aria-pressed'),'false');
    await step(45);
    const damp=await wet();
    assert.equal(damp[0],0);
    assert(damp[1]>0&&damp[1]<1&&damp[3]);
    await step(210);
    assert.deepEqual(await wet(),[0,0,false,false,0]);
    // Exercise the real traffic loop after the UI checks. Put a queued car
    // behind the bike, then remove the obstruction for long enough to release.
    const lights=await page.evaluate(()=>{
      const {S,veh,bike,tick,R,cam}=ride;
      const scooters=S.getObjectByName('Moving scooters');
      const sedan=S.getObjectByName('Player sedan');
      if(!sedan?.geometry.attributes.brake||sedan.visible)throw Error('Expected separate hidden player car');
      const meshes=S.children.filter(m=>m!==scooters&&m!==sedan&&m.geometry?.attributes.brake);
      // Each bus batch also includes terminal bays. Check their brake lights
      // separately from the moving fleet (see transport-site.test.mjs).
      const buses=meshes.filter(m=>m.geometry.attributes.shuttle);
      const parked=buses.map((m,k)=>{
        const moving=veh.filter(v=>v.bus&&v.k===k).length;
        return Array.from(m.geometry.attributes.brake.array.slice(moving));
      });
      const vehicles=veh.length,car=veh[0],lamp=meshes[0].geometry.attributes.brake;
      veh.length=1; // Isolate the signal from unrelated moving traffic.
      car.r??=bike.on.r;
      car.d=car.r.len/2;
      // The display batch copies its visible rows just before rendering.
      // Cover the whole estate so the first simulated car stays in row 0
      // while the lane solver pulls its synthetic position onto the road.
      const overview=cam.clone();
      overview.position.set(0,4000,0);
      overview.lookAt(0,0,0);
      overview.fov=90;overview.aspect=1;overview.far=6000;
      overview.updateProjectionMatrix();
      overview.updateMatrixWorld();
      const samples=[];
      for(let i=0;i<10;i++){
        Object.assign(car,{x:bike.x,z:bike.z-(i<2?5:30),h:0,v:i===0?6:0});
        tick(.05);
        S.onBeforeRender(R,S,overview);
        if(meshes[0].count!==meshes[0].instanceMatrix.count)throw Error('Traffic rows culled');
        samples.push(lamp.getX(car.i));
      }
      const count=meshes.reduce((n,m)=>n+m.count,0)-parked.flat().length;
      return {count,parked,vehicles,samples,carDraws:meshes.length-buses.length,scooters:scooters.count,helmets:S.getObjectByName('Rider helmets').count};
    });
    assert.deepEqual(lights.parked,[[0,0],[0]]);
    assert.equal(lights.count,lights.vehicles);
    assert.equal(lights.carDraws,1);
    assert.equal(lights.scooters,lights.helmets);
    assert.deepEqual(lights.samples.slice(0,5),[1,1,1,1,1]);
    assert.equal(lights.samples.at(-1),0);
    const soundState=state=>page.waitForFunction(s=>window.contexts.at(-1)?.state===s,state);
    await soundState('running');
    assert.equal(await page.evaluate(()=>window.contexts[0].panners),4);
    assert.equal(await page.locator('dialog[open],[role=dialog]:visible,#find,#book').count(),0);
    await el('bPause').tap();
    assert.equal(await el('tools').isVisible(),false);
    assert.equal(await el('resume').isVisible(),true);
    await soundState('suspended');
    await el('resume').tap();
    await soundState('running');
    await page.keyboard.press('Escape');
    await soundState('suspended');
    await el('tab-set').tap();
    await el('sound').tap();
    await soundState('closed');
    await el('resume').tap();
    await step();
    assert.equal(await page.evaluate(()=>window.contexts.length),1);
    await page.keyboard.press('Escape');
    await el('tab-set').tap();
    await el('sound').tap();
    await el('resume').tap();
    await soundState('running');
    await step();
    assert.deepEqual(await page.evaluate(()=>window.contexts.map(c=>c.panners)),[4,4]);
    // The prompt only appears beside a car. The menu finds one from anywhere.
    assert.equal(await el('bDrive').isVisible(),false);
    await el('bPause').tap();
    await el('pzCar').tap();await step();
    assert.equal(await page.evaluate(()=>ride.driving.active),true);
    assert.equal(await el('bDrive').textContent(),'下车');
    assert.equal(await page.evaluate(()=>window.contexts.at(-1).panners),5);
    await el('bDrive').tap();await step();
    assert.equal(await page.evaluate(()=>ride.driving.active),false);
    assert.equal(await el('bDrive').textContent(),'上车');
    assert.deepEqual(errors,[]);
    console.log('Manual controls, map, traffic, audio, rain and language switching passed');
  } finally {
    await browser.close();
  }
}
test().catch(error=>{console.error(error);process.exitCode=1});
