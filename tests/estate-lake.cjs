// Local full and phone checks from 湖景路 through the villa gates to path 713. The first pose is
// seeded once. Each subsequent turn uses the ordinary walk simulation.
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
    url.hash='haojing';
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:90000});
    const result=await p.evaluate(async()=>{
      const {ground}=await import('./world.js');
      const {player:b,tick,key,R,S}=ride;
      const walker=S.getObjectByName('Walker');
      let maxStep=0,turns=0,distance=0;
      function walk(x,z){
        key.w=key.shift=1;
        for(let j=0;j<1500;j++){
          const d=Math.hypot(x-b.x,z-b.z);
          if(d<.01)return;
          b.h=Math.atan2(x-b.x,b.z-z);
          const y=b.y;
          tick(Math.min(.05,d/5.4));
          maxStep=Math.max(maxStep,Math.abs(b.y-y));
        }
        throw Error('Stopped at '+[b.x,b.z]+' heading for '+[x,z]);
      }
      const x=116.35,z=442.9;
      Object.assign(b,{x,z,h:Math.PI/2,y:ground(x,z)+.15});
      for(let i=0;i<16;i++)tick(.05);
      // Through 715 and 716, down 621, then back via 720 and 719.
      const checks=[[137.1,442.3],[146,441.45],[164.28,441.45],[174,442.3],[186.7,442.7],
         [238.2,441.9],[238.03,524.3],[237.9,606],[237.8,697],[186.6,697.9],
         [175.9,696.7],[164.5,695.85],[150,695.85],[137,697.5],[116.9,698],
         // Follow 622 and the ring to the brick forecourt opposite 623.
         // Round the guard booth on its street side and pass the
         // southern entrance lamp before turning back onto the walk.
         [122.1,697.9],[122.5,844],[121.85,848.9],[122.39,852.3],
         [125.6,864.22],[158.7,864.16],[161.3,864.98],[168.5,864.44],[238,864.2],
         // The marked pair of nose-out spaces crosses the pavement.
         // Follow the kerb past the bollards and both bumpers.
         [319,864.2],[321,866.32],[338,866.32],[340,864.2],[430,864.2],[501.3,864.2],
         // Check both corners and the unpaved link out to 713 and back.
         [501.3,862],[493,862],[509,862],[502.1,861],[502.1,847],
         [502.1,841],[502.1,822.1],[502.1,857],[501.3,876]];
      for(const [u,v] of checks){
        distance+=Math.hypot(b.x-u,b.z-v);
        walk(u,v);
        if(++turns%3===2)ride.render();
      }
      key.w=key.shift=0;
      ride.render();
      return {turns,distance,maxStep,gl:R.getContext().getError(),same:!!walker&&walker===S.getObjectByName('Walker')};
    });
    assert.deepEqual(errors,[]);
    assert.equal(result.turns,39);
    assert.ok(result.distance>1100&&result.same&&result.maxStep<.165,JSON.stringify(result));
    assert.equal(result.gl,0);
    console.log(phone?'WebKit':'Chromium',result);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
