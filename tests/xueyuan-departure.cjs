// Both kerbs of 学院路. Pull out from the parked rows along the school.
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
      for(const east of [false,true]){
        const x=east?244.512:235.527,z=east?-464.8:-349.4,h=east?.00206:Math.PI+.00221;
        Object.assign(player,{x:x+(east?-1.56:1.56),z,h,dist:0,y:W.ground(x,z)+.13});
        if(!driving.nearby(player)?.parked||!driving.enter(player,player,0))throw Error('No access');
        const {car}=driving;
        if(Math.hypot(car.x-x,car.z-z)>.002||car.v!==0||car.k!==+!east)throw Error('Wrong vehicle');
        let distance=0;
        // Set the steering rack at rest, back up, swing out and unwind.
        const stages=[[7,0,.35],[east?11:15,-.34,.35],[10,0,-1],[21,.15,-1],
          [east?13:10,.15,0],[east?20:21,.15,1],[218,.15,0]];
        // Past the north parking row the booth island widens. Ease
        // right around its pointed end before approaching the table.
        if(east)stages.push([24,.15,.41],[26,.15,-.41],[230,.15,0]);
        else stages.push([127,.15,0]);
        for(const [i,[n,gas,steer]] of stages.entries()){
          key.w=Math.max(0,gas);key.s=Math.max(0,-gas);key[' ']=+!gas;
          key.a=Math.max(0,-steer);key.d=Math.max(0,steer);
          for(let j=0;j<n;j++){
            const {x,z}=car;
            tick(.05);
            distance+=Math.hypot(car.x-x,car.z-z);
            if(gas&&car.v*gas<=0)throw Error('Stopped at '+[east,i,j,car.x,car.z]);
          }
          if(!gas&&car.v)throw Error('Failed to stop');
          if(i!==0&&i!==3&&i!==6&&i!==stages.length-1)continue;
          render();
          const v=cam.position.clone().set(car.x,car.y+.82,car.z).project(cam);
          if(R.getContext().getError()||!(Math.hypot(v.x,v.y)<1&&Math.abs(v.z)<1))throw Error('Lost view at '+i);
          if(save)shots[(east?'east':'west')+i]=R.domElement.toDataURL('image/jpeg',.92).split(',')[1];
        }
        const offset=(car.x-x)*(east?-1:1);
        if(!(offset>(east?.9:2.15)&&offset<3.1&&Math.abs(car.z-z)>52&&player.on?.r.i===192))
          throw Error('Missed through lane '+[car.x,car.z,player.on?.r.i]);
        runs.push({east,distance,x:car.x,z:car.z});
        key.w=0;key[' ']=1;
        for(let n=0;n<9;n++)tick(.05);
        driving.park();
      }
      return {runs,shots};
    },{quality,save:!!process.env.SHOTS});
    if(process.env.SHOTS)for(const [name,data] of Object.entries(shots))
      writeFileSync(join(process.env.SHOTS,quality+'-xueyuan-'+name+'.jpg'),Buffer.from(data,'base64'));
    assert.deepEqual(errors,[]);
    console.log(quality,runs);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
