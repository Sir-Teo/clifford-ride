// Recover a hillside pickup from its own URL, exit into the overview,
// return in place, then pan to a street near Gate 5 without taking the
// explicit school shortcut. Keep the same scene between those actions.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
async function run(touch){
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['localhost','127.0.0.1','[::1]'].includes(url.hostname));
  url.searchParams.set('quality',touch?'compact':'full');
  url.hash='bike/-1115/651.55/0';
  const browser=await (touch?webkit:chromium).launch(touch?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1060,height:642},
      hasTouch:touch,isMobile:touch,reducedMotion:'reduce',locale:'en'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const f=window.requestAnimationFrame;
      window.requestAnimationFrame=cb=>cb.name==='frame'?0:f(cb);
    });
    const press=id=>touch?p.tap('#'+id):p.click('#'+id);
    const ready=()=>p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:120000});
    const state=async()=>{
      const s=await p.evaluate(()=>{
        for(let i=0;i<16;i++)ride.tick(.05);
        ride.render();
        const {player:b,driving:d,mode,cam,R}=ride;
        if(R.getContext().getError())throw Error('WebGL');
        return {mode,x:b.x,z:b.z,h:b.h,k:d.active?d.car.k:null,hash:location.hash,
          label:document.getElementById('bDrive').textContent,
          shortcut:!document.getElementById('walkSchool').hidden,fov:cam.fov};
      });
      console.log(touch?'compact':'full',s);
      return s;
    };
    await p.goto(url.href);await ready();
    assert.equal((await state()).label,'Get in');
    await press('bDrive');
    const first=await state();
    assert.ok(first.k!=null&&Math.abs(first.x+1115)<.01);
    assert.match(first.hash,/^#drive\/-1115\.000\/648\.400\//);
    await p.reload();await ready();
    const again=await state();
    assert.equal(again.k,first.k);
    assert.deepEqual([again.x,again.z,again.h],[first.x,first.z,first.h]);
    await p.evaluate(()=>{window.estate=ride.S});
    await p.keyboard.press('v');
    const air=await state();
    assert.equal(air.mode,'air');assert.equal(air.shortcut,false);
    await p.keyboard.press('Escape');await p.keyboard.press('Escape');
    assert.equal((await state()).shortcut,false);
    await press('bRideHere');
    const back=await state();
    assert.equal(back.mode,'ride');
    assert.deepEqual([back.x,back.z,back.h],[air.x,air.z,air.h]);
    assert.equal(back.label,'Get in');
    await p.keyboard.press('v');await state();
    await p.evaluate(()=>Object.assign(ride.goal,{x:235,z:-324,d:92}));
    assert.equal((await state()).shortcut,true);
    await press('bRideHere');
    const road=await state();
    assert.ok(Math.hypot(road.x-235,road.z+324)<4);
    assert.match(road.hash,/^#bike\//);
    await p.keyboard.press('v');await state();
    await p.evaluate(()=>Object.assign(ride.goal,{x:-1106,z:354,d:130}));
    assert.equal((await state()).shortcut,false);
    await press('bRideHere');
    const west=await state();
    assert.ok(Math.hypot(west.x+1106,west.z-354)<4);
    assert.match(west.hash,/^#bike\/-110/);
    assert.equal(await p.evaluate(()=>ride.S===window.estate),true);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
run(!!process.env.WEBKIT).catch(e=>{console.error(e);process.exitCode=1});
