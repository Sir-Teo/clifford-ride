// Reverse out of the west row of 祈福大道, using the public
// walking and Get in controls. Car motion runs on 50 ms simulation steps.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
async function run(touch){
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  const quality=touch?'compact':'full';
  url.searchParams.set('quality',quality);
  url.hash='bike/-160.23/-431.69/-1.95';
  const b=await (touch?webkit:chromium).launch(touch?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await b.newPage({viewport:touch?{width:390,height:844}:{width:1060,height:642},
      hasTouch:touch,isMobile:touch,reducedMotion:'reduce',locale:'en-US'});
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
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/eight-'+quality+'-'+name+'.jpg'});
    };
    const toggle=()=>touch?p.tap('#bDrive'):p.keyboard.press('f');
    await p.evaluate(()=>{ride.veh.length=0;for(let i=0;i<12;i++)ride.tick(.05)});
    const avenue=async()=>assert.equal(await p.textContent('#street'),'Clifford Avenue');
    await avenue();
    await shot('door');
    await toggle();
    const pull=await p.evaluate(()=>{
      const {player,driving:d}=ride,c=d.car;
      if(!d.active||c.x!==-163.2||c.z!==-430.5)throw Error('Entry '+[player.x,player.z,c?.k]);
      for(const [n,gas,steer] of [[32,-.59375,0],[29,-.59375,1],[17,-.59375,0],[10,0,0]]){
        for(let i=0;i<n;i++){
          d.move(player,.05,{gas,steer,brake:!gas,wet:0},0);
          if(gas&&c.brake)throw Error('Contact '+[c.x,c.z]);
        }
      }
      for(let i=0;i<14;i++)ride.tick(.05);
      return [player.on?.r.i,player.on?.e,c.x,c.z,c.h,c.v];
    });
    console.log(quality,pull);
    assert.equal(pull[0],7);
    assert.ok(pull[1]<-1.15&&!pull[5]);
    await shot('lane');
    const end=await p.evaluate(()=>{
      const {player,driving:d}=ride,c=d.car;
      for(let i=0;i<230;i++){
        const stop=c.z> -410;
        const a=Math.PI+Math.atan2(c.x+154.45,5)-c.h;
        const steer=Math.max(-1,Math.min(1,3*Math.atan2(Math.sin(a),Math.cos(a))-.4*c.steer));
        d.move(player,.05,{gas:stop?0:.2,steer,brake:stop,wet:0},0);
        if(!stop&&c.brake)throw Error('Contact '+[c.x,c.z]);
        if(stop&&!c.v)break;
      }
      for(let i=0;i<14;i++)ride.tick(.05);
      return [player.on?.r.i,c.x,c.z,c.v];
    });
    console.log(quality,end);
    assert.equal(end[0],7);
    assert.ok(end[2]> -410&&!end[3]);
    await avenue();
    await shot('south');
    await toggle();
    assert.equal(await p.evaluate(()=>ride.driving.active),false);
    const path=await p.evaluate(()=>{
      const {land,key,player,tick}=ride;
      land(-167.7,-347,0);
      key.w=key.shift=1;
      for(let i=0;i<680&&player.z> -510;i++)tick(.05);
      key.w=key.shift=0;
      return [player.x,player.z];
    });
    console.log(quality,path);
    assert.ok(path[1]<=-510);
    await shot('walk');
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
}
run(!!process.env.WEBKIT).catch(e=>{console.error(e);process.exitCode=1});
