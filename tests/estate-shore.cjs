// Independently seed the east court and path 713 on the south shore.
// Walk each circuit with ordinary simulation ticks, including the return.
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
    url.hash='lakeplaza';
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:90000});
    const result=await p.evaluate(async()=>{
      const {ground}=await import('./world.js');
      const {courtY}=await import('./lake-court-plan.js');
      const {player:b,key,tick,R,S}=ride;
      const walker=S.getObjectByName('Walker');
      let distance=0,steps=0,drift=0,maxStep=0;
      function walk(x,z){
        const X=b.x,Z=b.z,length=Math.hypot(x-X,z-Z);
        key.w=key.shift=1;
        for(let i=0;i<500;i++){
          const d=Math.hypot(x-b.x,z-b.z);
          if(d<.005){
            key.w=key.shift=0;
            for(let j=0;j<8;j++)tick(.05);
            return;
          }
          b.h=Math.atan2(x-b.x,b.z-z);
          const u=b.x,v=b.z,y=b.y;
          tick(Math.min(.05,d/7.1));
          const offset=Math.abs((x-X)*(b.z-Z)-(z-Z)*(b.x-X))/length;
          const move=Math.hypot(u-b.x,v-b.z),step=Math.abs(y-b.y);
          if(!Number.isFinite(step+offset)||offset>.15||move>.28||step>.16)
            throw Error('Unstable passage at '+[b.x,b.z]+' toward '+[x,z]+' step '+step+' drift '+offset);
          maxStep=Math.max(maxStep,step);
          drift=Math.max(drift,offset);
          distance+=move;
          steps++;
        }
        throw Error('Stopped at '+[b.x,b.z]+' toward '+[x,z]);
      }
      function circuit(x,z,h,points){
        Object.assign(b,{x,z,h,y:ground(x,z)});
        for(let i=0;i<15;i++)tick(.05);
        for(const [u,v,view] of points){
          walk(u,v);
          if(view)ride.render();
          if(view==='centre'&&Math.abs(b.y-courtY)>.04)
            throw Error('Court height '+b.y+' expected '+courtY);
        }
        walk(x,z);
        ride.render();
      }
      // From the pavement through the fence, back past the seating,
      // to each entrance, through the gap, out to the second path.
      circuit(538.81,507.7,-Math.PI/2,[
        [531.04,507.7,'gate'],[531.04,481.3],[527.7,491.5,'centre'],
        [531.04,502.3],[531.04,507.7],[533.96,507.7],
        [533.96,512.15],[533.35,512.15,'north door'],[533.96,512.15],
        [533.96,516.95],[526.35,516.95,'gap'],[533.96,516.95],
        [533.96,521.75],[533.35,521.75,'south door'],[533.96,521.75],
        [533.96,520.76],[538.6,520.76,'return']
      ]);
      // Pass the upper-bank shelter on 713 from both directions.
      circuit(428,823.07,Math.PI/2,[
        [437.5,823.07,'east'],[451,822.92],[437.5,823.07,'west']
      ]);
      return {distance,steps,maxStep,drift,same:!!walker&&walker===S.getObjectByName('Walker'),
        gl:R.getContext().getError()};
    });
    assert.deepEqual(errors,[]);
    assert.ok(result.same&&result.distance>160&&result.distance<162,JSON.stringify(result));
    assert.equal(result.gl,0);
    console.log(phone?'WebKit':'Chromium',result);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
