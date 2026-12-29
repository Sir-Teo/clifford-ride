// Roundabout to the shop steps via the gap between parked cars.
// Loop behind the shop and follow 26th Street back to the junction.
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
      const {D,ground,roads,walls}=await import('./world.js');
      if(!D.hujing||roads[652].n!=='湖景二十六街')throw Error('Missing 湖景居');
      if(!walls.some(([x,z])=>Math.abs(x+79.4)<.05&&Math.abs(z-125.47)<.05))
        throw Error('Missing shelter');
      if(!walls.some(([x,z])=>Math.abs(x+67.9)<.05&&Math.abs(z-119.4)<.05))
        throw Error('Missing shop');
      const {player:b,tick,key,R,S}=ride;
      const walker=S.getObjectByName('Walker');
      const route=[[-97,127],[-85.5,127],[-79,127,'shelter'],[-72,127],
        [-68.9,127,'door'],[-71.4,127],[-71.4,139],[-48,139],[-48,127,'rear'],
        [-48,110.9],[-69.6,110.6],[-77,110.45,'strip'],[-94,110.1],[-97,127]];
      const stops={};
      let distance=0,maxStep=0,drift=0,peak;
      function walk([x,z,type]){
        const X=b.x,Z=b.z,length=Math.hypot(x-X,z-Z);
        distance+=length;
        for(let i=0;i<Math.ceil(length/.27)+10;i++){
          const d=Math.hypot(x-b.x,z-b.z);
          if(d<.01){
            if(type){
              stops[type]=b.y-ground(b.x,b.z);
              ride.render();
            }
            return;
          }
          b.h=Math.atan2(x-b.x,b.z-z);
          const y=b.y;
          tick(Math.min(.05,d/5.4));
          const step=Math.abs(b.y-y);
          if(!Number.isFinite(step))throw Error('Invalid floor at '+[b.x,b.z]);
          if(step>maxStep){maxStep=step;peak=[b.x,b.z]}
          drift=Math.max(drift,Math.abs((x-X)*(b.z-Z)-(z-Z)*(b.x-X))/length);
          if(drift>.12)throw Error('Deflected at '+[b.x,b.z]+' heading for '+[x,z]);
        }
        throw Error('Stopped at '+[b.x,b.z]+' heading for '+[x,z]);
      }
      const [x,z]=route[0];
      Object.assign(b,{x,z,h:Math.PI/2,y:ground(x,z)+.13});
      for(let i=0;i<16;i++)tick(.05);
      key.w=key.shift=1;
      for(const point of route.slice(1))walk(point);
      key.w=key.shift=0;
      ride.render();
      return {stops,distance,maxStep,peak,drift,gl:R.getContext().getError(),
        same:!!walker&&walker===S.getObjectByName('Walker')};
    });
    assert.deepEqual(errors,[]);
    console.log(phone?'WebKit':'Chromium',result);
    assert.ok(result.distance>155&&result.maxStep<.21&&result.same);
    const {shelter,door,rear,strip}=result.stops;
    assert.ok(Math.abs(shelter-.14)<.02&&door>.2&&door<.34);
    assert.ok(Math.abs(rear)<.16&&Math.abs(strip-.13)<.03);
    assert.equal(result.gl,0);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
