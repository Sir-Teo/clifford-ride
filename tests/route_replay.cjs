// Replay the bike against placed obstacles, optionally with traffic on each directed itinerary.
// The local browser response is instrumented only for this test. The separate
// planner and Cruise tests exercise moving traffic, rendering and controls.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');

async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const seed=process.env.RIDE_TRAFFIC_SEED;
    const stepMs=Number(process.env.RIDE_STEP_MS??50);
    assert(Number.isInteger(stepMs)&&stepMs>=10&&stepMs<=50,'RIDE_STEP_MS must be 10–50');
    const streets=process.argv.includes('--streets');
    if(seed!==undefined)assert.match(seed,/^[0-9]{1,9}$/);
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(moving=>{
      window.moving=moving;
      let seed=66;
      Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
      const gl=WebGL2RenderingContext.prototype;
      for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced'])gl[name]=()=>{};
      const raf=window.requestAnimationFrame;
      window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn);
    },process.argv.includes('--traffic'));
    await page.route('https://fonts.googleapis.com/**',route=>route.abort());
    await page.route('**/app.js',async route=>{
      const response=await route.fetch();
      let source=await response.text();
      // Switch only the stream used by vehicle spawning and junction choices.
      if(seed!==undefined){
        const section=source.indexOf('function spawn(f,'),end=source.indexOf('const blocked=',section);
        assert(section>0 && end>section);
        source=source.slice(0,section)+'const drivingRandom=rng('+Number(seed)+');\n'+
          source.slice(section,end).replace(/\brv\b/g,'drivingRandom')+source.slice(end);
      }
      for(const [marker,replacement] of [
        // Keep the initial game ticks but omit shader compilation and rendering.
        ['env=PM.fromScene(envS,0,.1,100);S.environment=env.texture;', ''],
        ['R.setRenderTarget(PO.main);','R.compileAsync=async()=>{};PO.render=()=>{};R.setRenderTarget(PO.main);'],
        ['window.ride={',`window.replay={veh,planTrip,tour,ride,traffic,setup(trip){
          if(!window.moving)veh.length=0;
          mode="ride";
          Object.assign(bike,safeStart(trip.pose),{v:0,lean:0,st:0,dist:0});
          snap();
          for(const f of veh)spawn(f,bike.x,bike.z,true);
          setCruise(null);
          tour.begin(trip);
          setCruise(true);
          window.resets=window.contacts=0;
          window.firstContact=null;
        }};
        window.ride={`],
        ['if(fails>2||blocked(bike.x,bike.z)){','if(fails>2||blocked(bike.x,bike.z)){window.resets++;'],
        ['if(contact){[x,z]=contact;',`if(contact){
          window.contacts++;
          window.firstContact??={
            frame:window.frameNumber,road:bike.on?.r.i,x,z,bikeSpeed:bike.v,bikeHeading:bike.h,
            bus:car.bus,vehicleRoad:car.r.i,vehicleX:car.x,vehicleZ:car.z,
            vehicleSpeed:car.v,vehicleHeading:car.h
          };
          [x,z]=contact;`],
        // Skip the draw-only part of traffic. Building matrices and sampling
        // suspension heights for millions of vehicles dwarfs the ride itself.
        ['const y=surf(f.x,f.z),','if(window.replay)continue;const y=surf(f.x,f.z),'],
        ['B.bar.rotation.y=','if(window.replay)return;B.bar.rotation.y=']
      ]){
        assert.equal(source.split(marker).length,2,marker);
        source=source.replace(marker,replacement);
      }
      await route.fulfill({response,body:source});
    });
    await page.goto(process.env.RIDE_URL || 'http://127.0.0.1:8791/');
    await page.waitForFunction(()=>!document.getElementById('load') ||
      document.getElementById('load').classList.contains('failed'),null,{timeout:240000});
    assert(await page.evaluate(()=>!!window.replay && !document.getElementById('load')),'Game failed to load');
    // Diagnostic mode puts the bike on each street independently, four
    // metres from the end (less on tiny roads). No joining turns are tested.
    const batches=await page.evaluate(async streets=>{
      if(!streets)return Array.from({length:19},(_,i)=>
        Array.from({length:19},(_,j)=>[i,j]).filter(([a,b])=>a!==b));
      const W=await import('./world.js');
      const {cruiseRoad}=await import('./navigation.js');
      const {itinerary}=await import('./routing.js');
      const ids=[],batches=[];
      for(const r of W.roads.filter(cruiseRoad)){
        ids.push([r.i,1]);
        if(!r.one)ids.push([r.i,-1]);
      }
      window.replay.direct=(id,dir)=>{
        const r=W.roads.find(r=>r.i===id);
        const margin=Math.min(4,r.len/5);
        const ds=[margin,...r.L.filter(d=>d>margin&&d<r.len-margin),r.len-margin];
        if(dir<0)ds.reverse();
        const stop=d=>{
          const [x,z]=W.at(r,d);
          return {x,z,en:r.n||'Street '+id,zh:r.n||String(id)};
        };
        return itinerary(ds.slice(1).map((end,i)=>({r,start:ds[i],end})),stop(ds[0]),stop(ds.at(-1)));
      };
      while(ids.length)batches.push(ids.splice(0,60));
      return batches;
    },streets);
    const rows=[];
    for(const ids of batches){
      const batch=await page.evaluate(({ids,stepMs})=>{
        const dt=stepMs/1000;
        const {tour,planTrip,ride,setup,direct}=window.replay,b=window.ride.bike;
        const trials=[];
        for(const [i,j] of ids){
          const trip=(direct||planTrip)(i,j);
          setup(trip);
          let frames=0,jump=0,peak=-Infinity,off=0,still=0,longest=0,worst,impact;
          let contactFrames=0,closeFrames=0;
          const limit=Math.ceil((trip.length/3.4+20)/dt);
          while(tour.active && frames<limit){
            const {x,z}=b,previous=window.contacts;
            window.frameNumber=frames+1;
            ride(dt);
            if(window.contacts>previous)contactFrames++;
            if(window.moving){
              window.replay.traffic(dt,b.x,b.z);
              // Sample after both updates. Count at most once per frame even
              // if two vehicles pass close together at the same junction.
              for(const car of window.replay.veh){
                if(car.x==null)continue;
                const dx=b.x-car.x,dz=b.z-car.z;
                if(Math.abs(dx)>7||Math.abs(dz)>7)continue;
                const s=Math.sin(car.h),c=Math.cos(car.h);
                const end=Math.max(0,Math.abs(dx*s+dz*c)-(car.bus?5.7:2.6));
                const side=Math.max(0,Math.abs(dx*c-dz*s)-(car.bus?1.6:1.3));
                if(end*end+side*side<.25){closeFrames++;break}
              }
            }
            frames++;
            const d=Math.hypot(x-b.x,z-b.z),edge=b.on?.e??100;
            still=d<.2*dt?still+1:0;
            longest=Math.max(longest,still);
            if(d>jump){
              jump=d;
              if(jump>.7)impact=[x,z,b.on?.r.i,frames];
            }
            if(edge>peak){
              peak=edge;
              worst=[x,z,b.on?.r.i,frames];
            }
            if(edge>=.4)off++;
          }
          trials.push({i,j,from:trip.start.en,to:trip.finish.en,
            arrived:document.getElementById('journey').dataset.state==='arrived',
            length:trip.length,frames,peak,off,jump,resets:window.resets,worst,impact,
            stepMs,longestStopSeconds:longest*dt,vehicleContacts:window.contacts,
            contactSeconds:contactFrames*dt,closeSeconds:closeFrames*dt,firstContact:window.firstContact,
            gap:Math.hypot(b.x-trip.finish.x,b.z-trip.finish.z)});
        }
        return trials;
      },{ids,stepMs});
      rows.push(...batch);
      if(process.argv[2] && !process.argv[2].startsWith('--'))fs.writeFileSync(process.argv[2],JSON.stringify(rows));
      console.log(rows.length,batch[0].from,'arrived',batch.filter(r=>r.arrived).length,
        'excursions',batch.filter(r=>r.off).length,'jumps or resets',batch.filter(r=>r.jump>1||r.resets).length);
    }
    assert.deepEqual(errors,[]);
    if(process.argv.includes('--traffic')){
      const sum=field=>rows.reduce((total,r)=>total+r[field],0);
      console.log({stepMs,seed:seed??'default',frames:sum('frames'),
        contactRides:rows.filter(r=>r.vehicleContacts).length,contactSeconds:+sum('contactSeconds').toFixed(3),
        closeSeconds:+sum('closeSeconds').toFixed(3),longestStopSeconds:Math.max(...rows.map(r=>r.longestStopSeconds))});
    }
    const failures=rows.filter(r=>!r.arrived || r.gap>=8 || r.jump>1 || r.resets || r.off);
    if(streets){
      assert.equal(rows.length,1531);
      console.log('Street directions needing review',failures.length);
      assert.equal(failures.length,0);
      return;
    }
    assert.equal(rows.length,342);
    console.log('Failed pairs',failures.map(r=>[r.i,r.j]));
    assert.equal(failures.length,0);
  } finally {
    await browser.close();
  }
}
run().catch(e=>{console.error(e);process.exitCode=1});
