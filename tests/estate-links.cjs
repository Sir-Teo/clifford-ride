// Local full and phone checks for the western lane. The first pose is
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
    url.searchParams.set('quality',phone?'compact':'full');
    url.hash='haojing';
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:90000});
    const result=await p.evaluate(async()=>{
      const {roads,at,ground}=await import('./world.js');
      const {player:b,tick,key,R,S}=ride;
      const walker=S.getObjectByName('Walker');
      let maxStep=0,turns=0;
      function walk(x,z){
        key.w=key.shift=1;
        for(let j=0;j<900;j++){
          const d=Math.hypot(x-b.x,z-b.z);
          if(d<.002)return;
          b.h=Math.atan2(x-b.x,b.z-z);
          const y=b.y;
          tick(Math.min(.05,d/5.4));
          maxStep=Math.max(maxStep,Math.abs(b.y-y));
        }
        throw Error('Stopped at '+[b.x,b.z]+' heading for '+[x,z]);
      }
      const lane=roads[498],[[x,z]]=lane.p;
      Object.assign(b,{x,z,h:Math.PI,y:ground(x,z)+.15});
      for(let i=0;i<16;i++)tick(.05);
      const arms=roads.slice(481,498);
      for(const [x,z] of lane.p){
        walk(x,z);
        const arm=arms.find(t=>t.p[0][1]===z);
        if(!arm)continue;
        const [X,Z]=at(arm,9);
        walk(X,Z);
        if(++turns%4===1)ride.render();
        walk(x,z);
      }
      walk(-444,849.8);
      key.w=key.shift=0;
      ride.render();
      return {turns,maxStep,gl:R.getContext().getError(),same:!!walker&&walker===S.getObjectByName('Walker')};
    });
    assert.deepEqual(errors,[]);
    assert.equal(result.turns,17);
    assert.ok(result.same&&result.maxStep<.16);
    assert.equal(result.gl,0);
    console.log(phone?'WebKit':'Chromium',result);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
