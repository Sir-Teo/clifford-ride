// Walk to the parked SUV beside 环湖北路, turn left onto 717,
// then walk from the island to booth 55 without resetting the player.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
async function run(touch){
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  const quality=touch?'compact':'full';
  url.searchParams.set('quality',quality);
  url.hash='bike/565.3/618.85/1.25';
  const b=await (touch?webkit:chromium).launch(touch?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await b.newPage({viewport:touch?{width:390,height:844}:{width:1060,height:642},
      hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const next=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:next(f);
    });
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:150000});
    const shot=async name=>{
      assert.equal(await p.evaluate(()=>{ride.render();return ride.R.getContext().getError()}),0);
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/bay-'+quality+'-'+name+'.jpg'});
    };
    const toggle=()=>touch?p.tap('#bDrive'):p.keyboard.press('f');
    await p.evaluate(()=>{for(const v of ride.veh)v.x=null;for(let i=0;i<12;i++)ride.tick(.05)});
    const walk=points=>p.evaluate(points=>{
      const {key,player:b,tick}=ride;
      for(const [x,z] of points){
        key.w=key.shift=1;
        for(let i=0;i<400;i++){
          const dist=Math.hypot(x-b.x,z-b.z);
          if(dist<.005)break;
          b.h=Math.atan2(x-b.x,b.z-z);
          tick(Math.min(.05,dist/5.4));
        }
        key.w=key.shift=0;
        if(Math.hypot(x-b.x,z-b.z)>.05)throw Error('Blocked at '+[b.x,b.z]);
      }
      for(let i=0;i<12;i++)tick(.05);
    },points);
    await walk([[566.99,618.5]]);
    await shot('start');
    await toggle();
    const out=await p.evaluate(()=>{
      const {driving:d,player:b,key,tick}=ride;
      if(!d.active||Math.hypot(b.x-568.8,b.z-617.9)>.01||b.on?.r.i!==620)throw Error('Missed SUV at 620');
      const bay=[b.x,b.z],roads=new Set();
      for(let i=1;i<620&&d.active;i++){
        const speed=Math.abs(b.v),left=(b.x-495)*.989-(b.z-607.2)*.146-5;
        const stop=left<=speed*speed/22+.15;
        key.w=!stop&&speed<4;key[' ']=stop;
        if(b.z<600.84||b.x<555){
          const aim=2*Math.PI-1.7178-.12*(599.59-(b.x-546.44)*.148-b.z);
          const diff=aim-(b.h+d.car.steer*.37);
          key.a=diff<-.024;key.d=diff>.024;
        }
        tick(.05);
        roads.add(b.on?.r.i);
        if(!b.v)break;
      }
      key.w=key.a=key.d=key[' ']=false;
      return {bay,roads:[...roads],x:b.x,z:b.z,speed:b.v};
    });
    console.log(quality,out);
    assert.deepEqual(out.roads,[620,717]);
    assert.equal(out.speed,0);
    assert.ok(Math.hypot(out.x-500,out.z-606.4)<.5);
    await shot('island');
    await toggle();
    assert.equal(await p.evaluate(()=>ride.driving.active),false);
    await walk([[505,604.1],[532.3,600.1],[537,599.4],[548.8,597.4],[547.9,596.5]]);
    await shot('sign');
    await walk([[549.7,595.4],[550.34,594.7],[551.19,594.5]]);
    await shot('booth');
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
}
(async()=>{await run(false);await run(true)})().catch(e=>{console.error(e);process.exitCode=1});
