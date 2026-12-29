// Depart every north forecourt bay from 福荫路 to the first block east
// of 福华路. Stage each walk at a free door and keep the other bays full.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
async function audit(touch){
  const quality=touch?'compact':'full';
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  url.searchParams.set('quality',quality);
  url.hash='bike/585/81/0';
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
    await p.route('**/app.js',async route=>{
      const response=await route.fetch();
      const body=(await response.text()).replace('window.ride={','window.ride={indexCar,access,thingH,by,surf,blocked,clearFoot,');
      await route.fulfill({response,body});
    });
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:150000});
    const result=await p.evaluate(()=>{
      const {access,thingH,by,surf,blocked,clearFoot,driving,veh}=ride;
      ride.tick(.05);ride.render();
      for(const f of veh)f.x=null;
      // Return the selected car to its spot between cases.
      access.leave=()=>{};
      const out=[],parallel=[-45.1,711.3,748.5,754.7,1126.5,1138.9,1132.7,
        1219.5,1194.7,1200.9,1207.1,1213.3,1225.7,1256.7];
      for(const t of by[4].a){
        const {x,z,s}=t;
        const side=z>=82&&z<=94&&parallel.includes(x);
        if(!side&&(x<421||x>651||z<76||z>80))continue;
        const sn=Math.sin(s),cs=Math.cos(s),player={x,z,h:Math.PI-s,dist:0,y:surf(x,z)};
        const door=[[1.6,0],[-1.6,0],[0,3.1],[0,-3.1],[1.48,1],[-1.48,1]].some(([side,along])=>{
          const X=x+cs*side+sn*along,Z=z-sn*side+cs*along;
          if(!clearFoot(X,Z,.3)||blocked(X,Z))return false;
          Object.assign(player,{x:X,z:Z,h:Math.atan2(x-X,Z-z),y:surf(X,Z)});
          return driving.nearby(player)?.parked===t;
        });
        if(!door||!driving.enter(player,player,0))throw Error('Failed to enter '+[x,z]);
        if(side){
          // Reverse briefly, pre-steer left while braking and pull into 4.
          for(const [n,gas,steer,b] of [[11,-1,0],[9,0,-1,1],[20,1,-1],[15,1,1],[18,0,0,1]]){
            for(let j=0;j<n;j++){
              driving.move(player,.05,{gas,steer,wet:0,brake:!!b},0);
              if(!b&&driving.car.brake)throw Error('Blocked alongside '+[x,z]);
            }
          }
        }else{
          // A reversing car pivots at the leading axle, so steer earlier.
          const dir=cs>0?1:-1;
          for(let i=0;i<260;i++){
            const {x:X,z:Z,h,v}=player;
            const straight=dir===1?Math.PI:0;
            const desired=straight+(Z<(dir===1?84.2:82.22)?0:Math.PI/2);
            const gas=Math.abs(v)<3.4?dir:0;
            const steer=dir*Math.min(1,Math.max(-1,Math.atan2(Math.sin(desired-h),Math.cos(desired-h))*2));
            const brake=x-X>10;
            driving.move(player,.05,{gas,steer,wet:0,brake},0);
            if(!brake&&driving.car.brake)throw Error('Blocked from '+[x,z]+' at '+[X,Z]);
            if(brake&&!player.v)break;
          }
        }
        if(player.v||player.on?.r.i!==4||player.on.e> -2||(side?player.x-x<8:x-player.x<10))throw Error('Missed 4 from '+[x,z]);
        out.push([x,player.on.e]);
        driving.park();t.taken=false;ride.indexCar(thingH,t);
      }
      ride.render();
      return {cars:out.length,margin:Math.min(...out.map(t=>-t[1])),gl:ride.R.getContext().getError()};
    });
    console.log(quality,result);
    assert.equal(result.cars,38);
    assert.equal(result.gl,0);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
(async()=>{await audit(false);await audit(true)})().catch(e=>{console.error(e);process.exitCode=1});
