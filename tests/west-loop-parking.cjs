// Ride the parallel bays on the west loop. Each start uses street view's normal
// walking and Get in controls. Car motion runs on 50 ms simulation steps.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
async function run(touch){
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  const quality=touch?'compact':'full';
  url.searchParams.set('quality',quality);
  url.hash='bike/-813.2/796.05/.38';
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
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/west-'+quality+'-'+name+'.jpg'});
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

    for(const [x,z,k] of [[-811.8,792.8,5],[-986.6,-52.8,0]]){
      const yard=x< -900;
      if(yard)await p.evaluate(()=>ride.land(-986.6,-55.8,Math.PI));
      await walk([yard?[-986.6,-54.46]:[-812.44,794.39]]);
      await shot('door-'+x);
      await toggle();
      const result=await p.evaluate(({x,z,k})=>{
        const {driving:d,key,tick,player:b}=ride;
        if(!d.active||Math.hypot(b.x-x,b.z-z)>.01||d.car.k!==k)
          throw Error('Missed car at '+[x,z]+' got '+[b.x,b.z,d.car?.k]);

        for(const [n,gas,steer,brake] of [[10,0,-1,true],[21,1,-1],[14,1,1],[20,0,1,true]]){
          key.s=gas<0;key.w=gas>0;key.a=steer<0;key.d=steer>0;key[' ']=!!brake;
          for(let i=0;i<n;i++){
            tick(.05);
            if(!brake&&d.car.brake)throw Error('Contact at '+[b.x,b.z]);
          }
        }
        key.a=key.d=key[' ']=false;
        return {x:b.x,z:b.z,v:b.v,road:b.on?.r.i,edge:b.on?.e};
      },{x,z,k});
      console.log(quality,x,result);
      assert.equal(result.road,20);
      assert.equal(result.v,0);
      assert.ok(result.edge< -1&&Math.hypot(x-result.x,z-result.z)>9);
      if(yard)await p.evaluate(()=>{
        // With the launch apron gone, only the surveyed arcade surface can
        // carry the sedan to the gate. Sample a right turn beside the deck.
        const check=(x,z,h)=>{
          if(!ride.driving.clear(x,z,h))throw Error('Arcade blocked at '+[x,z]);
        };
        for(let x=-809;x< -624.2;x+=.25)check(x,-142.2,Math.PI/2);
        for(let a=0;a<Math.PI/2;a+=.025)
          check(-624.2+4.5*Math.sin(a),-137.7-4.5*Math.cos(a),Math.PI/2+a);
        for(let z=-137.7;z< -129;z+=.25)check(-619.7,z,Math.PI);
      });
      await shot('lane-'+x);
      await toggle();
      assert.equal(await p.evaluate(()=>ride.driving.active),false);
    }
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
}
(async()=>{await run(false);await run(true)})().catch(e=>{console.error(e);process.exitCode=1});
