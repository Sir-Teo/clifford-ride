// Two originally north-facing templates on the southbound side of 福怡路.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const {writeFileSync}=require('node:fs');
const {join}=require('node:path');

(async()=>{
  const touch=!!process.env.WEBKIT,quality=touch?'compact':'full';
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  url.searchParams.set('quality',quality);
  url.hash='campus/gardengate';
  const browser=await (touch?webkit:chromium).launch(touch?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
  });
  try{
    const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1060,height:642},
      hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const next=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:next(f);
    });
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:120000});
    const {runs,shots}=await p.evaluate(async({save,quality})=>{
      const W=await import('./world.js');
      const {driving,player,key,cam,R,tick,render}=ride;
      if(ride.quality!==quality||driving.active)throw Error('Expected pedestrian');
      ride.veh.length=0;
      const shots={},runs=[];
      for(const south of [false,true]){
        const x=south?-487.3:-490,z=south?804:-206.5,h=Math.PI;
        Object.assign(player,{x:x-1.56,z,h,dist:0,y:W.ground(x,z)+.13});
        if(!driving.nearby(player)?.parked||!driving.enter(player,player,0))throw Error('No access');
        const {car}=driving;
        if(Math.hypot(car.x-x,car.z-z)>.002||car.v!==0||Math.cos(car.h)>-.999)throw Error('Wrong vehicle');
        let distance=0;
        // Set the steering rack at rest, back up, swing out and unwind.
        const stages=[[7,0,-.35],[11,-.34,-.35],[10,0,1],[19,.15,1],
          [11,.15,0],[18,.15,-1],[south?142:345,.15,0]];
        for(const [i,[n,gas,steer]] of stages.entries()){
          key.w=Math.max(0,gas);key.s=Math.max(0,-gas);key[' ']=+!gas;
          key.a=Math.max(0,-steer);key.d=Math.max(0,steer);
          for(let j=0;j<n;j++){
            const {x,z}=car;
            tick(.05);
            distance+=Math.hypot(car.x-x,car.z-z);
            if(gas&&car.v*gas<=0)throw Error('Stopped at '+[south,i,j,car.x,car.z]);
          }
          if(!gas&&car.v)throw Error('Failed to stop');
          if(i!==0&&i!==3&&i!==6)continue;
          render();
          const v=cam.position.clone().set(car.x,car.y+.82,car.z).project(cam);
          if(R.getContext().getError()||!(Math.hypot(v.x,v.y)<1&&Math.abs(v.z)<1))throw Error('Lost view at '+i);
          if(save)shots[(south?'south':'north')+i]=R.domElement.toDataURL('image/jpeg',.92).split(',')[1];
        }
        const offset=x-car.x;
        if(!(offset>1.95&&offset<2.35&&car.z-z>(south?23:51)&&player.on?.r.i===649))
          throw Error('Missed through lane '+[car.x,car.z,player.on?.r.i]);
        runs.push({south,distance,x:car.x,z:car.z});
        key.w=0;key[' ']=1;
        for(let n=0;n<9;n++)tick(.05);
        driving.park();
      }
      return {runs,shots};
    },{quality,save:!!process.env.SHOTS});
    if(process.env.SHOTS)for(const [name,data] of Object.entries(shots))
      writeFileSync(join(process.env.SHOTS,quality+'-fuyi-'+name+'.jpg'),Buffer.from(data,'base64'));
    assert.deepEqual(errors,[]);
    console.log(quality,runs);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
