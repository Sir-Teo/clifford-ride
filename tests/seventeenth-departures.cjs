// Roll out of every parked car along the three stretches of Seventeenth.
// Restore each bay before entering the next car, retaining street obstacles.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
async function audit(touch){
  const quality=touch?'compact':'full';
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  url.searchParams.set('quality',quality);
  url.hash='bike/692/-4/1.57';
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
      const body=(await response.text()).replace('window.ride={','window.ride={indexCar,nearRoad,access,thingH,by,surf,blocked,clearFoot,');
      await route.fulfill({response,body});
    });
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:150000});
    const result=await p.evaluate(()=>{
      const {nearRoad,access,thingH,by,surf,blocked,clearFoot,driving,veh}=ride;
      ride.tick(.05);ride.render();
      for(const f of veh)f.x=null;
      // Return the selected car to its spot between cases.
      access.leave=()=>{};
      const out=[];
      for(const t of by[4].a){
        const {x,z,s}=t;
        if(x<420||x>1165||z< -11||z>4)continue;
        const on=nearRoad(x,z);
        if(on?.r.i!==258)continue;
        const sn=Math.sin(s),cs=Math.cos(s),player={x,z,h:Math.PI-s,dist:0,y:surf(x,z)};
        const door=[[1.6,0],[-1.6,0],[0,3.1],[0,-3.1],[1.48,1],[-1.48,1]].some(([side,along])=>{
          const X=x+cs*side+sn*along,Z=z-sn*side+cs*along;
          if(!clearFoot(X,Z,.3)||blocked(X,Z))return false;
          Object.assign(player,{x:X,z:Z,h:Math.atan2(x-X,Z-z),y:surf(X,Z)});
          return driving.nearby(player)?.parked===t;
        });
        if(!door||!driving.enter(player,player,0))throw Error('Failed to enter '+[x,z]);
        // Direction along the kerb and which way to steer to leave it.
        // The steep nose-in spaces east of 福临路 need reversing.
        const dir=Math.sign(sn),sign=(z<on.z?1:-1)*dir;
        const noseIn=x>860&&x<940||x>940&&s<1||Math.abs(x-638.88)<.1;
        const gas=noseIn?-1:1;
        const hold=x>860&&x<940?([881.2,901.9,906.3,930.1].includes(x)?11:14):
          x>940&&s>3?11:x>940&&s<1?0:14;
        const step=(gas,steer,brake=false)=>{
          driving.move(player,.05,{gas,steer,wet:0,brake},0);
          if(!brake&&driving.car.brake)throw Error('Blocked from '+[x,z]+' at '+[player.x,player.z]);
        };
        // Two close pairs use a short reverse, then pre-steer at rest.
        const back=Math.abs(x-489.78)<.1?7:Math.abs(x-544.85)<.1?10:0;
        const angle=back===10?-sign:0;
        for(let i=0;i<7;i++)step(0,angle,true);
        for(let i=0;i<back;i++)step(-gas,angle);
        for(let i=0;i<11;i++)step(0,sign,true);
        for(let i=0;i<hold;i++)step(gas,sign);
        for(let i=0;i<110;i++){
          // The nearest bay to 福临路 needs to clear the crossing too.
          const brake=Math.abs(player.x-x)>(x===868.3?16:x===984.4?7.6:9);
          if(brake&&!player.v)break;
          const desired=Math.atan2(dir*4,gas*(player.z-on.z)),d=desired-player.h;
          const steer=gas*Math.min(1,Math.max(-1,2.3*Math.atan2(Math.sin(d),Math.cos(d))));
          step(!brake&&Math.abs(player.v)<4?gas:0,steer,brake);
        }
        if(player.v||player.on?.r.i!==258||player.on.e> -1.8||Math.abs(x-player.x)<(x===984.4?7.6:9))
          throw Error('Missed 258 from '+[x,z]+' at '+[player.x,player.z,player.v,player.on?.r.i]);
        out.push([x,player.on.e]);
        driving.park();t.taken=false;ride.indexCar(thingH,t);
      }
      ride.render();
      return {cars:out.length,margin:Math.min(...out.map(t=>-t[1])),gl:ride.R.getContext().getError()};
    });
    console.log(quality,result);
    assert.equal(result.cars,63);
    assert.equal(result.gl,0);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
(async()=>{await audit(false);await audit(true)})().catch(e=>{console.error(e);process.exitCode=1});
