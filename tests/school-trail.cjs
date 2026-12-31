// Follow the wayfinding HUD through the live street and all four flights.
// Freeze only the game loop so browser events and dialog focus still run.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const apple=!!process.env.WEBKIT,quality=process.env.QUALITY||'compact';
(async()=>{
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  url.searchParams.set('quality',quality);
  url.hash='#walkto/510';
  const browser=await (apple?webkit:chromium).launch(apple?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:apple?{width:375,height:812}:{width:1200,height:740},
      hasTouch:apple,reducedMotion:'reduce'});
    p.setDefaultTimeout(120000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error'&&/shader|WebGL|THREE/.test(m.text()))errors.push(m.text().slice(0,210))});
    await p.addInitScript(()=>{
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn);
    });
    await p.goto(url.href,{waitUntil:'domcontentloaded'});
    await p.waitForSelector('#load',{state:'detached'});
    async function settle(){
      return p.evaluate(()=>{
        const {player:b,tick,R,render}=ride;
        for(let i=0;i<12;i++)tick(.05);
        render();
        const gl=R.getContext();
        if(gl.isContextLost()||gl.getError())throw Error('WebGL error');
        return [b.x,b.y,b.z,b.h];
      });
    }
    async function booth(no){
      const [x,y,z,h]=await settle();
      assert.ok(Math.hypot(x-233.68,z+395.35)<.01&&Number.isFinite(y)&&Math.cos(h)<-.99,[x,y,z,h].join());
      assert.equal(new URL(p.url()).hash,'#walkto/'+no);
      assert.ok(await p.isVisible('#trail'));
      assert.ok((await p.innerText('#trail')).includes(String(no)));
    }
    await booth(510);
    await p.keyboard.down('w');
    await p.keyboard.down('Shift');
    await p.evaluate(()=>{
      const {player:b,tick,key,R,render}=ride,trail=document.getElementById('trail');
      function step(dt){
        tick(dt);
        if(ride.interior||ride.mode!=='ride'||location.hash!=='#walkto/510'||document.querySelector('dialog[open]'))
          throw Error('Unexpected scene change at '+[b.x,b.y,b.z]);
        const arrived=b.z<=-332.15&&Math.abs(b.x-314.77)<3;
        if(!arrived&&(!trail.getClientRects().length||!trail.textContent.includes('510')))
          throw Error('Lost guidance at '+[b.x,b.y,b.z,trail.textContent]);
      }
      function to(x,z){
        for(let i=0;i<800;i++){
          const distance=Math.hypot(x-b.x,z-b.z);
          if(distance<.02)return;
          b.h=Math.atan2(x-b.x,b.z-z);
          step(Math.min(.05,distance/(key.shift?5.4:2.2)));
        }
        throw Error('Blocked at '+[b.x,b.y,b.z]+' heading to '+[x,z]);
      }
      // Cross at Gate 5 and turn north through the entrance on the plaza.
      for(const [x,z] of [[233.48,-391],[233.4,-355],[233.51,-298.8],[247.1,-298.8],
        [247.1,-303.23],[258.125,-303.23],[258.125,-307.75],[304.5,-307.75],
        [304.5,-327],[304.5,-329.26]])to(x,z);
      key.w=key.shift=0;
      for(let i=0;i<6;i++)step(.05);
      const base=b.y;
      key.w=1;
      // Leave the main aisle in 105 and follow the gap behind the desks.
      to(290.45,-329.26);to(290.45,-336.45);to(294.05,-336.45);to(294.05,-332.4);
      if(!trail.textContent.includes('Find the door'))throw Error(trail.textContent);
      to(291.36,-332.37);to(291.36,-333.06);to(291.3,-333.06);to(291.3,-333.12);
      to(290.45,-333.12);to(290.45,-332.4);
      if(!trail.textContent.includes('Return to the gallery'))throw Error(trail.textContent);
      to(290.45,-329.26);
      // Returning from the east door must start up the short flight.
      to(304.5,-329.26);to(304.5,-319.2);to(324,-319.2);
      if(!trail.textContent.includes('Across the plaza'))throw Error(trail.textContent);
      to(336.96,-319.2);to(336.96,-332);
      if(!trail.textContent.includes('Court walk'))throw Error(trail.textContent);
      to(336.96,-339.35);to(395.82,-339.35);
      if(!trail.textContent.includes('East stairs'))throw Error(trail.textContent);
      to(333.43,-339.35);to(333.43,-329.26);
      for(let floor=1;floor<=4;floor++){
        to(320.9,-329.26);to(320.9,-327.98);
        to(330.1,-327.98);to(330.1,-329.26);
        if(Math.abs(b.y-base-3.6*floor)>.06)throw Error('Wrong landing '+[floor,b.x,b.y,b.z]);
        if(floor<4){
          // The west end is over 30 m from the next stair. An indoor
          // detour should not trip the outdoor route cancellation limit.
          to(291,-329.26);
          if(!trail.textContent.includes('Stairs up'))throw Error(trail.textContent);
        }
        render();
        if(R.getContext().getError())throw Error('Rendering floor '+(floor+1));
      }
      // A detour into the library passage must lead back around 502.
      to(291.28,-329.26);to(291.28,-339);
      if(!trail.textContent.includes('Back to the gallery'))throw Error(trail.textContent);
      to(291.28,-329.26);to(292.92,-329.26);
      if(!trail.textContent.includes('Along the gallery'))throw Error(trail.textContent);
      to(314.77,-329.26);to(314.77,-332.05);to(314.77,-336.45);to(316.61,-336.45);
      key.w=0;
    });
    await p.keyboard.up('Shift');await p.keyboard.up('w');
    await settle();
    assert.equal(new URL(p.url()).hash,'#walkto/510');
    assert.ok((await p.innerText('#street')).includes('510'));
    assert.ok(!await p.isVisible('#trail'));

    await p.keyboard.press('e');
    await p.click('#showcase');
    await p.click('#campusWalk');
    assert.equal(await p.getAttribute('#campusWalk','aria-pressed'),'true');
    await p.click('[data-site="105"]');
    await booth(105);
    // Cancel away from the starting point to detect any unnoticed reset.
    await p.keyboard.down('w');await settle();await p.keyboard.up('w');
    const before=await settle();
    assert.ok(before[2]>-395&&await p.isVisible('#trail'));
    await p.click('#campusButton');
    await p.click('#endTrail');
    if(await p.isVisible('#campus'))await p.click('#campusClose');
    const after=await settle();
    assert.ok(after.every((v,i)=>Math.abs(v-before[i])<.01));
    assert.ok(!await p.isVisible('#trail'));
    assert.ok(!new URL(p.url()).hash.startsWith('#walkto/'));
    assert.deepEqual(errors,[]);
    console.log(apple?'WebKit':quality,'Booth 28 to 510, four flights, retarget to 105 and cancel passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
