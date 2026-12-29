// Leave the inner west yard past the raised gate, using the public
// walking and Get in controls. Car motion runs on 50 ms simulation steps.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
async function run(touch){
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  const quality=touch?'compact':'full';
  url.searchParams.set('quality',quality);
  url.hash='bike/-998/-22.42/3.14';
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
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/yard-'+quality+'-'+name+'.jpg'});
    };
    const toggle=()=>touch?p.tap('#bDrive'):p.keyboard.press('f');
    await p.evaluate(()=>{ride.veh.length=0;for(let i=0;i<12;i++)ride.tick(.05)});
    await shot('door');
    await toggle();
    const drive=async phase=>p.evaluate(phase=>{
      const {player:b,driving:d}=ride;
      if(!d.active||d.car.k!==3)throw Error('Missed yard van at '+[b.x,b.z,d.car?.k]);
      const c=d.car;
      for(let i=0;i<180;i++){
        let target;
        if(phase===0)target=c.x< -995.85?Math.PI/2:0;
        if(phase===1)target=c.z> -38.7?-.95:0;
        if(phase===2)target=c.z> -53.86?0:-Math.PI/2;
        const steer=Math.max(-1,Math.min(1,(target-c.h-c.steer*.18)*5));
        const stop=phase===2&&c.x< -1005.5;
        d.move(b,.05,{gas:stop?0:.16,steer,brake:stop,wet:0},0);

        if(!stop&&c.brake)throw Error('Contact '+[c.x,c.z]);
        if(phase===0&&c.z< -34.6||phase===1&&c.z< -47||stop&&!c.v)break;
      }
      ride.tick(0);
      return {x:b.x,z:b.z,v:c.v,road:b.on?.r.i};
    },phase);
    for(let i=0;i<3;i++){
      const {x,z,v,road}=await drive(i);
      console.log(quality,i,x,z,v,road);
      if(i===0)assert.ok(x> -993&&z< -34.6);
      if(i===1)assert.ok(x< -996&&x> -999&&z< -47);
      if(i===2){
        assert.equal(road,20);
        assert.equal(v,0);
        assert.ok(x< -1005.5&&z< -56.5&&z> -58.3);
      }
      await shot('drive'+i);
    }
    await toggle();
    assert.equal(await p.evaluate(()=>ride.driving.active),false);
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
}
run(!!process.env.WEBKIT).catch(e=>{console.error(e);process.exitCode=1});
