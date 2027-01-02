const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');

module.exports=async function checkWalk({start,path,min,max,limit=.16,campus,bookmark}){
  const url=require('../tools/ride-url.cjs')();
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
    url.hash=bookmark||(campus?'campus/'+campus:start?'campus/gardengate':'westdrive');
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:600000});
    if(!start){
      assert.equal(await p.evaluate(()=>ride.mode),'air');
      await p.click('#bLand');
    }
    const result=await p.evaluate(({start,path,limit,direct})=>{
      const {player:b,key,tick,R,S}=ride;
      if(start&&!direct)ride.hop(...start);
      else for(let i=0;i<15;i++)tick(.05);
      const [x,z,h]=start||[259.2,-748.6,Math.PI/2];
      if(ride.mode!=='ride'||Math.hypot(b.x-x,b.z-z)>.08||Math.abs(b.h-h)>.02)
        throw Error('Unexpected start '+JSON.stringify([ride.mode,b.x,b.z,b.h]));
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
          tick(Math.min(.05,d/7.1));                    // never past the corner at a sprint
          const offset=Math.abs((x-X)*(b.z-Z)-(z-Z)*(b.x-X))/length;
          const move=Math.hypot(u-b.x,v-b.z),step=Math.abs(y-b.y);
          if(!Number.isFinite(step+offset)||offset>.15||move>.36||step>limit)
            throw Error('Unstable passage at '+[b.x,b.z]+' toward '+[x,z]+' step '+step+' drift '+offset);
          maxStep=Math.max(maxStep,step);
          drift=Math.max(drift,offset);
          distance+=move;
          steps++;
        }
        throw Error('Stopped at '+[b.x,b.z]+' toward '+[x,z]);
      }
      for(const [x,z,view,labels] of path){
        walk(x,z);
        if(view)ride.render();
        if(labels){
          const hud=['street','zone'].map(id=>document.getElementById(id).textContent);
          if(labels.some((s,i)=>hud[i]!==s))throw Error('Unexpected HUD at '+[x,z]+': '+hud+' expected '+labels);
        }
      }
      ride.render();
      return {distance,steps,maxStep,drift,same:!!walker&&walker===S.getObjectByName('Walker'),
        gl:R.getContext().getError()};
    },{start,path,limit,direct:!!(campus||bookmark)});
    assert.deepEqual(errors,[]);
    assert.ok(result.same&&result.distance>min&&result.distance<max,JSON.stringify(result));
    assert.equal(result.gl,0);
    console.log(phone?'WebKit':'Chromium',result);
  }finally{await browser.close()}
}
