// Parallel parking on the lower 天湖居 shoulder. Stage the walker at a
// door, then use the real pedals and steering with passing traffic paused.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
async function audit(touch){
  const quality=touch?'compact':'full';
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  url.searchParams.set('quality',quality);
  url.hash='bike/1336.9/427/2';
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
      const body=(await response.text()).replace('window.ride={','window.ride={access,thingH,by,nearRoad,surf,blocked,clearFoot,');
      await route.fulfill({response,body});
    });
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:150000});
    const result=await p.evaluate(async save=>{
      const {access,thingH,by,nearRoad,surf,blocked,clearFoot,driving,veh,player,R,cam}=ride;
      if(ride.quality!==save.quality)throw Error('Wrong graphics profile');
      for(const f of veh)f.x=null;
      // Restore the original row between independent trials.
      access.leave=()=>{};
      const shots={},runs=[];
      const {parkStation}=await import('./horizon-shoulder.js');
      function record(name){
        for(let j=0;j<4;j++)ride.tick(.05);
        ride.render();
        if(R.getContext().getError()||!cam.position.toArray().every(Number.isFinite))throw Error(name);
        if(save.images)shots[name]=R.domElement.toDataURL('image/jpeg',.93).split(',')[1];
      }
      for(const [x,reverse,back,counter] of [
        [1272.9,0,0,16],[1285.2,10,1,22],[1290.4,10,1,29],[1295.5,0,0,21],[1304,8,1,25],
        [1309.5,8,1,26],[1315,8,1,26],[1320.5,8,1,26],[1325.7,8,0,21],[1331.2,0,0,25],[1337.7,8,1,29]
      ]){
        const t=by[4].a.find(t=>t.x===x&&t.z>398&&t.z<433);
        const {z,s}=t;
        const door=[1.6,-1.6].some(d=>{
          const X=x+d*Math.cos(s),Z=z-d*Math.sin(s);
          Object.assign(player,{x:X,z:Z,h:Math.atan2(x-X,Z-z),y:surf(X,Z),v:0,on:nearRoad(X,Z)});
          return clearFoot(X,Z,.3)&&!blocked(X,Z)&&driving.nearby(player)?.parked===t;
        });
        if(!door||!driving.enter(player,player,0))throw Error('Door '+x);
        if(x===1337.7||x===1325.7)record('bay-'+x);
        const c=driving.car;
        let step=0,tilt=0,stops=0;
        for(const [frames,gas,steer,brake] of [
          [reverse,-1,back],[10,0,-1,true],[23,.25,-1],[counter,.25,1],[22,.25,0],[14,0,0,true]
        ])for(let j=0;j<frames;j++){
          const y=c.y;
          driving.move(player,.05,{gas,steer,brake:!!brake,wet:0},0);
          step=Math.max(step,Math.abs(c.y-y));tilt=Math.max(tilt,Math.abs(c.bank));
          if(!brake&&c.brake)stops++;
        }
        const distance=Math.hypot(c.x-x,c.z-z),p=parkStation(c.x,c.z);
        runs.push({x,road:player.on?.r.i,e:player.on?.e,step,tilt,stops,distance,v:c.v,offset:p?.[1]});
        if(x===1337.7||x===1325.7)record('lane-'+x);
        driving.park();t.taken=false;thingH.put(x-1.5,z-1.5,x+1.5,z+1.5,t);
      }
      return {runs,shots};
    },{quality,images:!!process.env.SHOTS});
    console.log(JSON.stringify(result.runs));
    if(process.env.SHOTS)for(const [name,b] of Object.entries(result.shots))
      require('node:fs').writeFileSync(process.env.SHOTS+'/'+quality+'-'+name+'.jpg',Buffer.from(b,'base64'));
    assert.equal(result.runs.length,11);
    for(const r of result.runs){
      assert.equal(r.road,241);
      assert.ok(r.e< -1.55&&r.distance>12&&Math.abs(r.offset)<.8,JSON.stringify(r));
      assert.ok(r.step<.02&&r.tilt<.04,JSON.stringify(r));
      assert.equal(r.v,0);
      assert.equal(r.stops,0);
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
audit(!!process.env.WEBKIT).catch(e=>{console.error(e);process.exitCode=1});
