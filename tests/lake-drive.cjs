// A continuous run from 环湖北路 over 717, stopping on the bridge
// and reversing back to the driveway. Use the ordinary player inputs.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
async function run(touch){
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  const quality=touch?'compact':'full';
  url.searchParams.set('quality',quality);
  url.hash='bike/546.44/599.59/-1.718';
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
    const toggle=()=>touch?p.tap('#bDrive'):p.keyboard.press('f');
    const frame=async(name,target)=>{
      const info=await p.evaluate(async target=>{
        const {player,driving,key,tick,veh,R}=ride;
        const W=await import('./world.js');
        for(const f of veh)f.x=null;
        const station=()=>((player.x-495)*63.5-(player.z-607.2)*9.4)/W.roads[717].len;
        if(target!=null){
          const dir=Math.sign(target-station()),pedal=dir<0?'w':'s';
          for(let i=0;i<400;i++){
            const speed=Math.abs(player.v),left=dir*(target-station());
            const stop=left<=speed*speed/22+.22;
            key[pedal]=!stop&&speed<5.5;
            key[' ']=stop;
            tick(.05);
            if(!stop&&driving.car.brake)throw Error('Blocked at '+station());
            if(stop&&!player.v)break;
          }
          key[pedal]=key[' ']=false;
        }
        for(let i=0;i<9;i++)tick(.05);
        ride.render();
        return {d:station(),x:player.x,z:player.z,v:player.v,wet:W.inWater(player.x,player.z),
          place:document.getElementById("street").textContent,active:driving.active,road:player.on?.r.i,error:R.getContext().getError()};
      },target);
      console.log(quality,name,info);
      assert.equal(info.error,0);
      if(target!=null){
        assert.equal(info.v,0);
        assert(Math.abs(info.d-target)<.6);
        assert.equal(info.road,717);
        assert(['BBQ Garden bridge','烧烤园入口桥'].includes(info.place),info.place);
      }
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/lake-'+quality+'-'+name+'.jpg'});
      return info;
    };
    await frame('start');
    await toggle();
    assert((await frame('drive')).active);
    assert((await frame('deck',22)).wet);
    await toggle();
    assert(!(await frame('walk')).active);
    await toggle();
    assert((await frame('return')).active);
    assert(!(await frame('island',4)).wet);
    await frame('reverse',50);
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
}
(async()=>{await run(false);await run(true)})().catch(e=>{console.error(e);process.exitCode=1});
