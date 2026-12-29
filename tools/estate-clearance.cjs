// Compare the driving probes with direct collision checks in the same world.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const touch=!!process.env.WEBKIT;
const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
url.searchParams.set('quality',touch?'compact':'full');
url.hash='campus/gardengate';
(async()=>{
  const browser=await (touch?webkit:chromium).launch(touch?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1060,height:642},
      hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
    await p.addInitScript(()=>{
      const next=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:next(f);
    });
    await p.route('**/app.js',async route=>{
      const response=await route.fetch();
      const body=(await response.text()).replace('window.ride={','window.ride={clearFoot,clearance,busBlocked,');
      await route.fulfill({response,body});
    });
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:135000});
    const report=await p.evaluate(async()=>{
      const {clearFoot,clearance,busBlocked}=ride;
      const W=await import('./world.js');
      const points=[];
      // Trace all three body probes at 0.1 m intervals along streets and
      // through parking at 12 m/s with the normal 120 Hz physics tick.
      for(const r of W.roads){
        if(r.c>7||r.len<15)continue;
        const start=r.len*.42;
        for(let i=0;i<80;i++){
          const [x,z,a,b]=W.at(r,start+i*.1);
          for(const u of [0,1.48,-1.48]){
            const d=r.w*(r.i%3)*.25;
            points.push(x+a*u-b*d,z+b*u+a*d);
          }
        }
      }
      const check=(x,z,r,i)=>!busBlocked(x,z,r)&&clearance.clear(x,z,r,i);
      const run=f=>{
        let hits=0;
        for(let i=0;i<points.length;i+=2)
          if(!f(points[i],points[i+1],1.08,(i>>1)%3))hits++;
        return hits;
      };
      for(let i=0;i<points.length;i+=2){
        const x=points[i],z=points[i+1],j=(i>>1)%3;
        if(clearFoot(x,z,1.08)!==check(x,z,1.08,j))throw Error('Changed contact '+[x,z,j]);
      }
      const ms=[[],[]],hits=run(clearFoot);
      for(let i=0;i<9;i++)for(let j=0;j<2;j++){
        clearance.reset();
        const n=(i+j)%2,f=n?check:clearFoot;
        const start=performance.now();
        if(run(f)!==hits)throw Error('Mismatch');
        const elapsed=performance.now()-start;
        if(i>=2)ms[n].push(elapsed);
      }
      return {quality:ride.quality,queries:points.length/2,hits,ms:ms.map(a=>a.sort((a,b)=>a-b)[3])};
    });
    console.log(report);
    assert(report.queries>100000&&report.hits>0);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
