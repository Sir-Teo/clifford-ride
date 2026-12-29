// Both lanes, both side walks and the parking return under food street bridge 3.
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
    url.hash='westdrive';
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:90000});
    assert.equal(await p.evaluate(()=>ride.mode),'air');
    await p.click('#bRideHere');
    const result=await p.evaluate(async()=>{
      const {player:b,key,tick,R,S}=ride;
      for(let i=0;i<15;i++)tick(.05);
      if(ride.mode!=='ride'||Math.hypot(b.x-259.2,b.z+748.6)>.08||Math.abs(b.h-Math.PI/2)>.02)
        throw Error('Gate 3 landing '+JSON.stringify([ride.mode,b.x,b.z,b.h]));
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
          tick(Math.min(.05,d/5.4));
          const offset=Math.abs((x-X)*(b.z-Z)-(z-Z)*(b.x-X))/length;
          const move=Math.hypot(u-b.x,v-b.z),step=Math.abs(y-b.y);
          if(!Number.isFinite(step+offset)||offset>.15||move>.28||step>.215)
            throw Error('Unstable passage at '+[b.x,b.z]+' toward '+[x,z]+' step '+step+' drift '+offset);
          maxStep=Math.max(maxStep,step);
          drift=Math.max(drift,offset);
          distance+=move;
          steps++;
        }
        throw Error('Stopped at '+[b.x,b.z]+' toward '+[x,z]);
      }
      // One unbroken loop from the actual Walk button. Include the road
      // crossing in each direction, then both side walks and the ramp.
      for(const [x,z,view] of [
        [277,-748.6,true],[288,-748.6],[298,-748.6,true],
        [298,-745.35],[288,-745.35],[288,-737,true],[288,-745.35],
        [277,-745.35],[258,-745.35,true],[238,-745.35],[238,-748.6],
        [254.61,-748.6],[254.61,-752],[269,-752,true],[282.9,-752],
        [282.9,-748.5],[283.6,-748.5],[283.6,-741.65],[272,-741.65,true],
        [255,-741.65],[254.61,-741.65],[254.61,-748.6],[259.2,-748.6]
      ]){
        walk(x,z);
        if(view)ride.render();
      }
      ride.render();
      return {distance,steps,maxStep,drift,same:!!walker&&walker===S.getObjectByName('Walker'),
        gl:R.getContext().getError()};
    });
    assert.deepEqual(errors,[]);
    assert.ok(result.same&&result.distance>218&&result.distance<224,JSON.stringify(result));
    assert.equal(result.gl,0);
    console.log(phone?'WebKit':'Chromium',result);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
