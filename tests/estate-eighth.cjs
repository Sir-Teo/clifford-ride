// Turn off 绿怡东路 and visit both sides of 绿怡八街, ending on 祈福大道.
// The same walker crosses every forecourt in both directions.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');

async function run(){
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  const phone=!!process.env.WEBKIT;
  const browser=await (phone?webkit:chromium).launch(phone?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
  });
  try{
    const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1060,height:642},
      hasTouch:phone,isMobile:phone,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const next=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:next(f);
    });
    url.searchParams.set('quality',phone?'compact':process.env.QUALITY||'full');
    url.hash='campus/gatefive';
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:90000});
    const result=await p.evaluate(async()=>{
      const {D,ground}=await import('./world.js');
      const {nineProfile}=await import('./luyi-nine.js');
      const street=nineProfile(590);
      if(!D.luyiNine)throw Error('Missing 八街 gardens');
      const {player:b,tick,key,R,S}=ride;
      const walker=S.getObjectByName('Walker');
      let distance=0,drift=0,maxStep=0,peak,low=Infinity,high=-Infinity;
      function walk([x,z]){
        const X=b.x,Z=b.z,length=Math.hypot(x-X,z-Z);
        distance+=length;
        for(let i=0;i<Math.ceil(length/.27)+10;i++){
          const d=Math.hypot(x-b.x,z-b.z);
          if(d<.01)return;
          b.h=Math.atan2(x-b.x,b.z-z);
          const y=b.y;
          tick(Math.min(.05,d/5.4));
          const step=Math.abs(b.y-y),lift=b.y-ground(b.x,b.z);
          if(!Number.isFinite(step+lift))throw Error('Invalid floor at '+[b.x,b.z]);
          if(lift<.05&&b.x>=-110&&b.x<=89)throw Error('Dropped off the paving at '+[b.x,b.z]);
          high=Math.max(high,lift);
          low=Math.min(low,lift);
          if(step>maxStep){maxStep=step;peak=[b.x,b.z]}
          // A walker sliding around a column can eventually reach a waypoint.
          // Check lateral movement as well as arrival.
          drift=Math.max(drift,Math.abs((x-X)*(b.z-Z)-(z-Z)*(b.x-X))/length);
          if(drift>.12)throw Error('Deflected at '+[b.x,b.z]+' heading for '+[x,z]);
        }
        throw Error('Stopped at '+[b.x,b.z]+' heading for '+[x,z]);
      }
      Object.assign(b,{x:100.5,z:-144.7,h:-Math.PI/2});
      for(let i=0;i<15;i++)tick(.05);
      const gates=street.north.concat(street.south).sort((a,b)=>b-a);
      key.w=key.shift=1;
      walk([94,-146]);
      walk([87,-150.3]);
      for(const [i,x] of gates.entries()){
        const lane=street.axis(x);
        // The first two gates follow the curved mouth of the street.
        const z=street.north.includes(x)?(x>85?-154.75:lane-4.12):
          x>85?-143.28:lane+6.95;
        walk([x,lane]);
        walk([x,z]);
        if(i%10===0)ride.render();
        walk([x,lane]);
      }
      walk([-113,-149.2]);
      walk([-121,-145.9]);
      walk([-128.9,-145.5]);
      key.w=key.shift=0;
      ride.render();
      return {gates:gates.length,distance,maxStep,peak,low,high,drift,gl:R.getContext().getError(),
        same:!!walker&&walker===S.getObjectByName('Walker')};
    });
    assert.deepEqual(errors,[]);
    console.log(phone?'WebKit':'Chromium',result);
    assert.ok(result.gates===40&&result.distance>640&&result.same);
    assert.ok(result.maxStep<.055&&result.low>-.02&&result.high<.34);
    assert.equal(result.gl,0);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
