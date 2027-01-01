// CHROMIUM_PATH=/usr/bin/chromium node tests/garden-ride.cjs
// Check direct street bookmarks and the switches from the viewpoint menu.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');

async function run(browser,label){
  const button=label==='#garden'||label==='#pan18';
  const page=await browser.newPage({
    viewport:button?{width:390,height:844}:{width:1280,height:800},
    isMobile:button,hasTouch:button,reducedMotion:'no-preference'
  });
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(300000);
  await page.addInitScript(()=>{
    // Hold the closest of eight WASD directions relative to the camera.
    // Recompute at each tick so a curved path needs no heading mutation.
    const held=new Set();
    function key(name,down){
      if(held.has(name)===down)return;
      document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key:name,bubbles:true}));
      if(down)held.add(name);else held.delete(name);
    }
    window.walkTo=(x,z)=>{
      const p=ride.player;
      const angle=Math.atan2(x-p.x,p.z-z)-p.h;
      const heading=Math.round(angle/(Math.PI/4))*Math.PI/4;
      const side=Math.sin(heading),forward=Math.cos(heading);
      key('w',forward>.5);key('s',forward<-.5);
      key('d',side>.5);key('a',side<-.5);
      key('Shift',true);
      ride.tick(.05);
    };
    window.releaseWalk=()=>{for(const k of held)key(k,false)};
    const gl=WebGL2RenderingContext.prototype;
    for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
      gl[name]=()=>{};
    }
    const raf=window.requestAnimationFrame;
    window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn);
    let seed=66;
    Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  });
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
  url.hash=label;
  console.log('Opening',url.href);
  await page.route('https://fonts.googleapis.com/**',r=>r.abort());
  await page.goto(url.href);
  await page.waitForFunction(()=>!document.getElementById('load')||
    document.getElementById('load').classList.contains('failed'));
  assert.equal(await page.locator('#load').count(),0,errors.join('\n')||'Boot failed');
  if(label==='#pan18'){
    const play=page.locator('#panPlay'),slider=page.locator('#panTime');
    const advance=seconds=>page.evaluate(s=>ride.tick(.01,s),seconds);
    assert(await slider.isVisible());
    await advance(1);
    assert.equal(await slider.inputValue(),'0');
    const yaw=()=>page.evaluate(()=>ride.lk.yaw);
    const initial=await yaw();
    await play.click();
    await advance(3.75);
    assert.ok(await yaw()<initial-.4);
    assert.equal(await slider.inputValue(),'3.75');
    const filmed=()=>page.evaluate(()=>({
      bank:ride.lk.roll,rotation:ride.cam.quaternion.toArray(),eye:ride.cam.position.toArray(),
      caster:ride.S.children.some(o=>o.name==='18th Street photographer'&&o.visible)
    }));
    const captured=await filmed();
    assert.ok(captured.caster&&Math.abs(captured.bank)>.01);
    await play.click();
    await advance(2);
    assert.equal(await slider.inputValue(),'3.75');
    assert.deepEqual(await filmed(),captured);
    await slider.press('End');
    assert.equal(await slider.inputValue(),'8.73');
    await advance(.01);
    assert.ok((await filmed()).eye[2]<captured.eye[2]-.2);
    await play.click();
    await advance(1);
    assert.equal(await slider.inputValue(),'1');
    await slider.evaluate(e=>{e.value=3.75;e.dispatchEvent(new Event('input'))});
    await advance(.02);
    assert.deepEqual(await filmed(),captured);
    await slider.evaluate(e=>{e.value=1;e.dispatchEvent(new Event('input'))});
    await play.click();
    await page.mouse.move(165,300);
    await page.mouse.down();
    await page.mouse.move(235,300);
    await page.mouse.up();
    await advance(2);
    assert.equal(await slider.inputValue(),'1');
    await play.click();await advance(10);
    assert.equal(await slider.inputValue(),'8.73');
    await advance(1);
    assert.equal(await slider.inputValue(),'8.73');
    await page.selectOption('#gardenFacing','#street18');
    assert(await slider.isHidden());
    assert.equal(new URL(page.url()).hash,'#street18');
    assert.equal((await filmed()).caster,false);
    await page.selectOption('#gardenFacing','#pan18');
    assert.equal(new URL(page.url()).hash,'#pan18');
    assert.equal(await yaw(),initial);
    assert.equal(await slider.inputValue(),'0');
    for(const [width,height] of [[320,640],[844,390],[390,844]]){
      await page.setViewportSize({width,height});
      const bounds=await page.locator('#gardenStop').boundingBox();
      assert(bounds.x>=0&&bounds.x+bounds.width<=width&&bounds.y>height*.6);
      assert(await slider.isVisible());
    }
    await play.click();await advance(2);
  }
  const choices={'#pan18':'#ride18','#garden':'#ride18','#yuzheng':'#yuzhengride','#kangyifront':'#kangyi'};
  const expected=choices[label]||label;
  if(choices[label]){
    assert(await page.locator('#gardenFacing').isVisible());
    await page.locator('#gardenRide').click();
    assert.equal(new URL(page.url()).hash,expected);
  }
  const snapshot=()=>page.evaluate(()=>({
    mode:ride.mode,x:ride.player.x,z:ride.player.z,speed:ride.player.v,h:ride.player.h,
    pan:ride.look.x,tilt:ride.look.y
  }));
  const step=n=>page.evaluate(n=>{for(let i=0;i<n;i++)ride.tick(.05)},n);
  await step(4);
  const start=await snapshot();
  assert.equal(start.mode,'ride');
  assert.equal(start.speed,0);
  assert.equal(start.pan,0);
  assert.equal(start.tilt,0);
  const {rideStart}=await import('../ride-starts.js');
  const pose=rideStart(expected);
  assert.ok(Math.hypot(start.x-pose.x,start.z-pose.z)<5);
  await page.keyboard.press('c');
  await step(80);
  assert.deepEqual(await snapshot(),start,label+' moved without input');
  assert.equal(await page.locator('#journey,#guidedRides,#bCruise,#tip').count(),0);
  // A short start check can pass even when the kerb or a newly added
  // porch blocks the far end. Run through the measured section.
  const distance={'#turn18':44,'#ride18':54,'#ride9':31,'#schoolcourt':34,'#yardride':14,'#xueyuan':64,
    '#wonderland':119,'#mingwang':45,'#huoli':42,'#yard':44,'#busyard':47,
    '#mingduentry':83,'#estatesdrive':51,'#yuxiuclimb':96,'#yuxiuentry':32,'#gymroad':31,'#carelane':31,
    '#seventh':120,'#springbridge':19,'#moonentry':5,'#moonwalk':9,'#breezeentry':92,'#rainbowdrive':55,'#clubdrive':31,
    '#station':88,'#hujing1':97,'#tileclimb':57,'#upperclimb':76,'#kywalk':32,'#lakebend':23,
    '#peakdrive':67,'#peakreturn':65,'#fanentry':40,'#palmbank':39,'#firecourt':38,
    '#hujing12':163,'#hu18':202,'#hujingrise':43,
    '#culture':76,'#yuxian':114,'#tenniscourt':20,'#hoopcourt':28,'#elite':47,
    '#serenity':72,'#yuxiangate':20,'#yuxianfield':86,'#coveredwalk':48,
    '#aqu':99,'#fuxiang10':40,'#bqu':105,'#fulin11':51,'#cqu':116,'#fuhua22':55,'#equ':82,
    '#shelters':108,'#depotlane':118,'#huoliwalk':41}[label];
  if(distance){
    // The enclosed yard keeps the indoor pace.
    const {pace}=await import('../foot-move.js'),yard=label==='#yardride';
    await page.keyboard.down('w');
    await step(8);
    assert.ok(Math.abs((await snapshot()).speed-(yard?pace.walk*.9:pace.jog))<1e-5,label+' jogging speed');
    await page.keyboard.down('Shift');
    await step(8);
    assert.ok(Math.abs((await snapshot()).speed-(yard?pace.jog:pace.sprint))<1e-5,label+' sprinting speed');
    const leg=await page.evaluate(({start,distance})=>{
      let advance=0,drift=0;
      const dx=Math.sin(start.h),dz=-Math.cos(start.h);
      const limit=Math.ceil(distance/(3.9*.05))+20;
      for(let i=0;i<limit&&advance<distance;i++){
        ride.tick(.05);
        const x=ride.player.x-start.x,z=ride.player.z-start.z;
        advance=x*dx+z*dz;
        drift=Math.max(drift,Math.abs(z*dx-x*dz));
      }
      return {advance,drift};
    },{start,distance});
    await page.keyboard.up('Shift');
    await page.keyboard.up('w');
    assert.ok(leg.advance>=distance&&leg.drift<.1,label+' '+JSON.stringify(leg));
    console.log('Ran',label,distance,'m');
  }
  if(label==='#moonentry'||label==='#moonwalk'){
    // Keep the two bends and every segment of the fountain circle in
    // the recorded order. Drive the public keyboard inputs only.
    const W=await import('../world.js');
    const {default:data}=await import('../data/world.json',{with:{type:'json'}});
    W.setData(data);W.prepRoads();
    const [ring,gate,,south]=W.roads.slice(W.D.yue.start+1);
    const route=label==='#moonentry'?[...gate.p.slice(2),...ring.p.slice(18),...ring.p.slice(1,18)]:
      [...south.p.slice(1,5),W.at(south,105).slice(0,2)];
    const result=await page.evaluate(path=>{
      const b=ride.player;
      let i=0,distance=0;
      for(let j=0;j<1250&&i<path.length;j++){
        const [x,z]=path[i];
        if(Math.hypot(x-b.x,z-b.z)<1.93){i++;continue}
        const X=b.x,Z=b.z;
        walkTo(x,z);
        distance+=Math.hypot(b.x-X,b.z-Z);
      }
      releaseWalk();
      return {i,x:b.x,z:b.z,distance};
    },route);
    console.log(label,result);
    assert.equal(result.i,route.length);
  }
  if(label==='#huoliwalk'){
    // Steer through the bends between the pools using ordinary key
    // events. The first straight leg ends on the first bridge span.
    const {huoliMap}=await import('../huoli-lake.js');
    const crossing=await page.evaluate(tracks=>{
      const b=ride.player;
      function centre(z){
        for(const [[x1,z1],[x2,z2]] of tracks)
          if(z>=z2)return x1+(x2-x1)*(z-z1)/(z2-z1);
        return tracks.at(-1)[1][0];
      }
      let deviation=0;
      for(let i=0;i<640&&b.z> -736.5;i++){
        walkTo(centre(b.z-.42),b.z-.42);
        deviation=Math.max(deviation,Math.abs(b.x-centre(b.z)));
      }
      releaseWalk();
      return {x:b.x,z:b.z,deviation};
    },huoliMap.tracks);
    console.log('Huoli crossing',crossing);
    assert.ok(crossing.z<=-736.5&&crossing.deviation<1.05,JSON.stringify(crossing));
  }
  if(button){
    // Exercise real touch events, including cancellation without a pointerup.
    const cdp=await page.context().newCDPSession(page);
    const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,
      touchPoints:x?[{x,y,id:1}]:[]});
    await touch('touchStart',160,370);
    await touch('touchMove',160,299);
    await page.waitForFunction(()=>document.querySelector('#stick i').style.transform.includes('-40px'),null,{timeout:10000});
    await step(25);
    const straight=await snapshot();
    // A full push jogs, as on the keyboard. Short pushes walk.
    const {pace}=await import('../foot-move.js');
    assert.ok(Math.abs(straight.speed-pace.jog)<.01,String(straight.speed));
    await touch('touchMove',196,299);
    await page.waitForFunction(()=>!document.querySelector('#stick i').style.transform.startsWith('translate(0px'),null,{timeout:10000});
    await step(5);
    const diagonal=await snapshot();
    assert.equal(diagonal.h,start.h);
    const right=(diagonal.x-straight.x)*Math.cos(start.h)+(diagonal.z-straight.z)*Math.sin(start.h);
    assert.ok(right>.15,'touch movement did not strafe right');
    await touch('touchCancel');
    await page.locator('#stick').waitFor({state:'hidden',timeout:10000});
  }
  assert.deepEqual(errors,[]);
  await page.close();
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--disable-accelerated-2d-canvas','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const hashes=process.argv.slice(2);
    for(const hash of hashes.length?hashes:['#garden','#pan18','#ride18','#yuzheng','#kangyifront','#ride9','#turn18','#schoolcourt','#yardride','#xueyuan'])await run(browser,hash);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
