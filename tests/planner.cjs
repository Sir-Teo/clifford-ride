// Run node tests/planner.cjs against the local server. Advance gameplay with a held clock.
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
    const errors = [];
    page.on('pageerror',e => errors.push(e.message));
    const singleFile=process.env.RIDE_HTML;
    if(singleFile){
      await page.context().setOffline(true);
      page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Unexpected network request '+r.url())});
    }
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
      await page.setContent(require('node:fs').readFileSync(singleFile,'utf8'),{timeout:120000});
    }else{
      await page.addInitScript(hold);
      await page.goto(process.env.RIDE_URL || 'http://127.0.0.1:8791/');
    }
    await page.waitForFunction(() => !document.getElementById('load') ||
      document.getElementById('load').classList.contains('failed'),null,{timeout:180000});
    assert.equal(await page.locator('#load').count(),0,'Boot failed '+errors.join(' ').slice(0,200));
    if(singleFile)assert.equal(await page.locator('#pause details').count(),2);
    const ids=await page.evaluate(()=>window.ride.finds.list.map(item=>item.id));
    assert.equal(ids.length,483);
    assert.equal(new Set(ids).size,ids.length);
    assert(ids.includes('p育英小学'));
    assert(ids.includes('p广州番禺区毓贤学校'));
    const el=id=>page.locator('#'+id);
    const step=(n=2)=>page.evaluate(n=>{for(let i=0;i<n;i++)ride.tick(.05)},n);
    const state=()=>el('journey').getAttribute('data-state');
    if(!singleFile){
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
        const batch=ride.S.children.find(m=>m.isInstancedMesh&&m.instanceMatrix.count===2600);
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
    await el('bPlanner').tap();
    assert(await el('planner').isVisible());
    assert.equal(await el('tripFrom').locator('option').count(),19);
    assert.equal(await el('tripTo').locator('option').count(),19);
    assert.equal(await el('lengthValue').innerText(),'1.57 km');
    assert.equal(await el('climbValue').innerText(),'23 m');
    assert.equal(await el('positionDot').isVisible(),false);
    await el('scrub').focus();
    await page.keyboard.press('ArrowRight');
    assert(await el('positionDot').isVisible());
    assert.match(await el('scrub').getAttribute('aria-valuetext'),/^10 m · /);
    await el('swapTrip').tap();
    assert.equal(await el('tripFrom').inputValue(),'4');
    assert.equal(await el('tripTo').inputValue(),'3');
    await el('tripFrom').selectOption('3');
    assert(await el('rideTrip').isDisabled());
    assert(await el('scrub').isDisabled());
    assert.match(await el('planNote').innerText(),/different places/);
    await page.keyboard.press('Escape');
    assert(!(await el('planner').isVisible()));
    assert.equal(await page.evaluate(()=>ride.mode),'air');
    await el('bPlanner').tap();
    await el('tripTo').selectOption('11');
    assert.match(await el('tripMap').getAttribute('aria-label'),/Main gate → Metro/);
    await el('lightChoice').locator('button').nth(2).tap();
    await el('rideTrip').tap();
    await step();
    assert.equal(await state(),'riding',errors.join(' ')||undefined);
    assert.equal(await el('bTime').textContent(),'Night');
    await el('bMore').tap();
    assert.equal(await el('bRain').textContent(),'Rain');
    assert.equal(await el('bRain').getAttribute('aria-pressed'),'false');
    await el('bRain').tap();
    assert.equal(await el('bRain').getAttribute('aria-pressed'),'true');
    assert.equal(await el('bMore').getAttribute('aria-expanded'),'false');
    assert.equal(await el('bCruise').getAttribute('aria-pressed'),'true');
    await page.keyboard.down('a');
    await step();
    await page.keyboard.up('a');
    assert.equal(await el('bCruise').getAttribute('aria-pressed'),'false');
    await el('bCruise').tap();
    const frames=await page.evaluate(()=>{
      let i=0;
      while(document.getElementById('journey').dataset.state==='riding' && i<14000){
        ride.tick(.05);i++;
      }
      return i;
    });
    assert.equal(await state(),'arrived');
    const wet=()=>page.evaluate(()=>[ride.weather.rain.value,ride.weather.wet.value,
      ride.S.getObjectByName('Rain').visible,ride.PO.out.showers.value,ride.weather.clock.value]);
    // The reduced-motion setting disables falling drops and moving ripples.
    assert.deepEqual(await wet(),[1,1,false,true,0]);
    assert.match(await el('tourNotice').textContent(),/Arrived · Metro/);
    assert.equal(await el('bLake').textContent(),'View on map');
    await el('bLake').focus();
    await step(221);
    assert(await el('bLake').isVisible());
    const end=await page.evaluate(()=>[ride.bike.x,ride.bike.z]);
    await el('bLake').tap();
    await step();
    assert.equal(await page.evaluate(()=>ride.mode),'air');
    assert.deepEqual(await wet(),[1,1,false,false,0]);
    const centre=await page.evaluate(()=>[ride.goal.x,ride.goal.z]);
    assert(Math.hypot(centre[0]-end[0],centre[1]-end[1])<8);
    await el('bMore').tap();
    await el('bLang').tap();
    await el('bPlanner').tap();
    assert.equal(await el('planTitle').textContent(),'规划骑行');
    await el('swapTrip').tap();
    assert.match(await el('tripMap').getAttribute('aria-label'),/市广路站 → 祈福大道正门/);
    await el('lightChoice').locator('button').nth(0).tap();
    await el('rideTrip').tap();
    await step(80);
    assert.equal(await state(),'riding',errors.join(' ')||undefined);
    assert.equal(await el('bTime').textContent(),'早晨');
    assert.equal(await el('bRain').textContent(),'下雨');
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
      const {S,veh,bike,tick}=ride;
      const scooters=S.getObjectByName('Moving scooters');
      const meshes=S.children.filter(m=>m!==scooters&&m.geometry?.attributes.brake);
      // Each bus batch also includes terminal bays. Check their brake lights
      // separately from the moving fleet (see transport-site.test.mjs).
      const buses=meshes.filter(m=>m.geometry.attributes.shuttle);
      const parked=buses.map((m,k)=>{
        const moving=veh.filter(v=>v.bus&&v.k===k).length;
        return Array.from(m.geometry.attributes.brake.array.slice(moving));
      });
      const count=meshes.reduce((n,m)=>n+m.count,0)-parked.flat().length;
      const vehicles=veh.length,car=veh[0],lamp=meshes[0].geometry.attributes.brake;
      veh.length=1; // Isolate the signal from unrelated moving traffic.
      car.r??=bike.on.r;
      car.d=car.r.len/2;
      const samples=[];
      for(let i=0;i<10;i++){
        Object.assign(car,{x:bike.x,z:bike.z-(i<2?5:30),h:0,v:i===0?6:0});
        tick(.05);
        samples.push(lamp.getX(0));
      }
      return {count,parked,vehicles,samples,scooters:scooters.count,helmets:S.getObjectByName('Rider helmets').count};
    });
    assert.deepEqual(lights.parked,[[0,0],[0]]);
    assert.equal(lights.count,lights.vehicles);
    assert.equal(lights.scooters,lights.helmets);
    assert.deepEqual(lights.samples.slice(0,5),[1,1,1,1,1]);
    assert.equal(lights.samples.at(-1),0);
    const soundState=state=>page.waitForFunction(s=>window.contexts.at(-1)?.state===s,state);
    await soundState('running');
    assert.equal(await page.evaluate(()=>window.contexts[0].panners),4);
    await page.evaluate(()=>ride.book(true));
    await soundState('suspended');
    await el('kC').tap();
    await soundState('running');
    await page.keyboard.press('Escape');
    await soundState('suspended');
    await el('sound').tap();
    await soundState('closed');
    await el('resume').tap();
    await step();
    assert.equal(await page.evaluate(()=>window.contexts.length),1);
    await page.keyboard.press('Escape');
    await el('sound').tap();
    await el('resume').tap();
    await soundState('running');
    await step();
    assert.deepEqual(await page.evaluate(()=>window.contexts.map(c=>c.panners)),[4,4]);
    assert.deepEqual(errors,[]);
    console.log('Rain, planner UI and bilingual guidance passed. Main gate to Metro',frames,'simulation steps');
  } finally {
    await browser.close();
  }
}
test().catch(error=>{console.error(error);process.exitCode=1});
