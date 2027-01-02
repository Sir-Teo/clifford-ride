// Turn from 七街 down the west lane, then visit the gates on 六街.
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
      const {ground,roadGap}=await import('./world.js');
      const {rowGardens}=await import('./garden-lane.js');
      const {gardenRowGateX}=await import('./garden-row-frontage.js');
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
          tick(Math.min(.05,d/7.1));
          const step=Math.abs(b.y-y),lift=b.y-ground(b.x,b.z);
          if(!Number.isFinite(step+lift))throw Error('Invalid floor at '+[b.x,b.z]);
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
      Object.assign(b,{x:165,z:-68.39,h:-Math.PI/2});
      for(let i=0;i<15;i++)tick(.05);
      const gates=rowGardens.filter(g=>g.row===20&&g.front===1||g.row===21&&g.front===-1)
        .sort((a,b)=>gardenRowGateX(a)-gardenRowGateX(b));
      key.w=key.shift=1;
      walk([139.7,-68.3]);
      walk([139.8,-40.3]);
      for(const [i,g] of gates.entries()){
        const x=gardenRowGateX(g),lane=-40.3-(x-139.8)*.3/82.6;
        walk([x,lane]);
        walk([x,g.edge+g.front*.6]);
        if(i%4===0)ride.render();
        walk([x,lane]);
      }
      walk([222.4,-40.6]);
      walk([222.3,-68.6]);
      key.w=key.shift=0;
      ride.render();
      const loop=distance;
      // Check every other street too. Isolate the kerbs from moving traffic
      // for these individual out-and-back probes, leaving fixed obstacles in place.
      ride.veh.length=0;
      for(const g of rowGardens){
        const x=gardenRowGateX(g),z=g.edge+(roadGap(x,g.edge)+.28)*g.front;
        Object.assign(b,{x,z,h:g.front===1?0:Math.PI});
        for(let i=0;i<5;i++)tick(.05);
        key.w=key.shift=1;
        walk([x,g.edge+g.front*.53]);
        walk([x,z]);
        key.w=key.shift=0;
      }
      return {approaches:rowGardens.length,loop,gates:gates.length,distance,maxStep,peak,low,high,drift,gl:R.getContext().getError(),
        same:!!walker&&walker===S.getObjectByName('Walker')};
    });
    assert.deepEqual(errors,[]);
    console.log(phone?'WebKit':'Chromium',result);
    assert.ok(result.gates===16&&result.loop>275&&result.same);
    assert.ok(result.approaches===208&&result.distance-result.loop>470);
    assert.ok(result.maxStep<.04&&result.low>.086&&result.high<.17);
    assert.equal(result.gl,0);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
