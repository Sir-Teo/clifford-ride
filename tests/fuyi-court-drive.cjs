// Northbound departures between the two median towers on 福怡路 and beyond.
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
      const reverse=-3.8/6.4;
      const swing=[[7,0,-1],[43,reverse,-1],[17,reverse,0],[10,0,0]];
      const tight=[[20,reverse,0],[16,reverse,-1],[14,0,1],[27,.2,1],[23,.2,0],[10,0,0]];
      const noseOut=[[17,.2,0],[38,.2,-1],[17,.2,0],[10,0,0]];
      // On the private 青怡居 apron drive east first, south between the gate
      // posts, then east on road 6. Stagger the stops to keep the lane open.
      const gates=[[74.8,45],[71.7,61],[68.6,77],[65.5,94]].map(([z,n],i)=>[-466.3,z,
        [[z>70?23:22,.2,0],[37,.2,1],[n,.2,0],[37,.2,-1],[166-42*i,.2,0],[10,0,0]]]);
      for(const [x,z,turn] of [[-482,145.8,swing],[-482,163.1,noseOut],[-481.6,279.6,tight],
        [-481.4,373.5,swing],[-481.1,475,tight],[-481.1,485.4,tight],
        ...gates]){
        // The lane end of the bay remains accessible even between two occupied spaces.
        Object.assign(player,{x:x+3.1,z,h:-Math.PI/2,dist:0,y:W.ground(x+3.1,z)+.13});
        const t=driving.nearby(player)?.parked;
        if(t?.x!==x||t.z!==z||!driving.enter(player,player,0))throw Error('No access '+z);
        const {car}=driving;
        if(Math.hypot(car.x-x,car.z-z)>.002||car.v!==0)throw Error('Wrong vehicle');
        let distance=0,passed=false;
        // After settling in the through lane, continue north and leave the car.
        const gate=x===-466.3,stages=gate?turn:[...turn,[z===145.8?208:118,.15,0],[10,0,0]];
        for(const [i,[n,gas,steer]] of stages.entries()){
          key.w=Math.max(0,gas);key.s=Math.max(0,-gas);key[' ']=+!gas;
          key.a=Math.max(0,-steer);key.d=Math.max(0,steer);
          for(let j=0;j<n;j++){
            const {x:X,z:Z}=car;
            tick(.05);
            distance+=Math.hypot(car.x-X,car.z-Z);
            if(gate&&Math.abs(car.z-77.6)<.14&&car.x> -462.5&&car.x< -457.8)passed=true;
            if(gas&&car.v*gas<=0)throw Error('Stopped at '+[z,i,j,car.x,car.z]);
          }
          if(!gas&&car.v)throw Error('Failed to stop');
          if(!gate&&i===turn.length-1&&(player.on?.r.i!==224||player.on.e> -1.15||Math.cos(car.h)<.99))throw Error('Lane '+[z,car.x,car.z,car.h]);
          if(i!==0&&i!==(gate?2:turn.length-1)&&i!==stages.length-1)continue;
          render();
          const v=cam.position.clone().set(car.x,car.y+.82,car.z).project(cam);
          if(R.getContext().getError()||!(Math.hypot(v.x,v.y)<1&&Math.abs(v.z)<1))throw Error('Lost view at '+i);
          if(save)shots[z+'-'+i]=R.domElement.toDataURL('image/jpeg',.92).split(',')[1];
        }
        if(gate?!(passed&&car.x> -453&&Math.sin(car.h)>.98&&player.on?.r.i===6&&player.on.e< -1.15):!(z-car.z>7&&Math.cos(car.h)>.99&&player.on?.r.i===224&&player.on.e< -1.15))
          throw Error('Missed through lane '+[z,car.x,car.z,car.h,player.on?.r.i]);
        runs.push({z,distance,x:car.x,end:car.z});
        if(!driving.exit(player))throw Error('Blocked door '+z);
      }
      return {runs,shots};
    },{quality,save:!!process.env.SHOTS});
    if(process.env.SHOTS)for(const [name,data] of Object.entries(shots))
      writeFileSync(join(process.env.SHOTS,quality+'-fuyi-224-'+name+'.jpg'),Buffer.from(data,'base64'));
    assert.deepEqual(errors,[]);
    console.log(quality,runs);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
