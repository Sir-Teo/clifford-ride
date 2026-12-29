// Approach from 688, walk through both porticoes and around the main pool.
// Place the player once. Every subsequent step uses the regular walk controller.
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
      if(!D.ridgeCourt)throw Error('Missing road 688 court');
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
          if(lift<.05&&!(b.x>749.15&&b.x<784.35&&Math.abs(b.z-226)<.03))throw Error('Dropped off the paving at '+[b.x,b.z]);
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
      Object.assign(b,{x:736,z:322,h:0,y:ground(736,322)+.15});
      for(let i=0;i<16;i++)tick(.05);
      const checks=[
        [735.8,313],[731,310],[728,305],[727.55,301],[729,297],[731,295],
        [735.8,294.4],[735.8,292],[735.8,284.4],
        // Pass between the plinths at z 285.5 and the pool edge at z 283.
        // Keep the foot position 25 cm inside the north edge of the deck.
        [723.6,284.4],[723.6,245.25],[735,245.25],[748.3,245.25],
        // Across the lawn to the short path. Walk both halves of the
        // court around the net posts before returning to the garden.
        [748.3,226],[784,226],[807.45,226],[807.45,215],[822.55,215],
        [822.55,237],[807.45,237],[807.45,226],[784,226],[748.3,226],
        [748.3,245.25],[748.3,284.4],
        [735.8,284.4],[723.6,284.4],[699.41,284.4],[699.41,292],
        [699.41,300],[728,300],[728,305],[731,310],[735.8,313],[736,322]
      ];
      key.w=key.shift=1;
      for(const [i,point] of checks.entries()){
        walk(point);
        if(i%3===1||point[1]===292)ride.render();
      }
      key.w=key.shift=0;
      ride.render();
      return {distance,maxStep,peak,low,high,drift,gl:R.getContext().getError(),
        same:!!walker&&walker===S.getObjectByName('Walker')};
    });
    assert.deepEqual(errors,[]);
    console.log(phone?'WebKit':'Chromium',result);
    assert.ok(result.distance>490&&result.same);
    assert.ok(result.maxStep<.17&&result.low>-.02&&result.high<.34);
    assert.equal(result.gl,0);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
