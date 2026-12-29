// Enter the west bay, steer around the pillars and take the loading lane
// to road 424. No collision overrides, teleport or helper road graph.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
async function audit(touch){
  const quality=touch?'compact':'full';
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  url.searchParams.set('quality',quality);
  url.hash='bike/-599.13/-568/0';
  const browser=await (touch?webkit:chromium).launch(touch?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1060,height:642},
      hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
    });
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:150000});
    const bay=await p.evaluate(()=>{
      for(let i=0;i<6;i++)ride.tick(.05);
      ride.render();
      const t=ride.driving.nearby(ride.player);
      return [t?.x,t?.z];
    });
    assert(Math.hypot(bay[0]+599.13,bay[1]+569.593)<.01);
    if(touch)await p.tap('#bDrive');else await p.keyboard.press('f');
    for(const goal of [-571,-587,-601,-679,-723]){
      const result=await p.evaluate(goal=>{
        const {player:q,driving:d}=ride;
        if(!d.active)throw Error('No car');
        for(let i=0;i<600&&q.z>goal;i++){
          const {x,z,h,v}=q;
          // Pull clear before swinging left. At the north end of the vault,
          // turn west. Keep right of the red dividers and merge at the end.
          const target=-620.67-4.45*Math.min(1,Math.max(0,(-702-z)/16));
          const desired=x< -595.42&&z> -574?Math.PI/2:z> -589?Math.atan2(-591.62-x,4):
            x> -617?Math.atan2(-4,z+594):Math.atan2(target-x,4);
          const steer=Math.max(-1,Math.min(1,Math.atan2(Math.sin(desired-h),Math.cos(desired-h))*2));
          const gas=v<(z< -606&&z> -674?9:4)?1:0;
          d.move(q,.05,{gas,steer,brake:false,wet:0},0);
          if(d.car.brake)throw Error('Blocked at '+[x,z,h]);
        }
        if(goal===-723)for(let i=0;i<30&&q.v;i++)d.move(q,.05,{gas:0,steer:0,brake:true,wet:0},0);
        ride.tick(.05);
        ride.render();
        return {x:q.x,z:q.z,v:q.v,road:q.on?.r.i,edge:q.on?.e,error:ride.R.getContext().getError()};
      },goal);
      console.log(quality,goal,result);
      assert(result.z<=goal);
      assert.equal(result.error,0);
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/deck-'+quality+goal+'.jpg'});
      if(goal===-723){
        assert.equal(result.road,424);
        assert(result.edge<0&&Math.hypot(result.x-bay[0],result.z-bay[1])>150);
        assert.equal(result.v,0);
      }
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
(async()=>{await audit(false);await audit(true)})().catch(e=>{console.error(e);process.exitCode=1});
