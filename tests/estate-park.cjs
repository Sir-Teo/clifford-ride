// One continuous walk from the mapped Wonder Park stop around the mall,
// then a short northbound drive to the east entrance on 福华路.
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
    const views=require('../data/map.json').D.views.flatMap(group=>group[2]);
    const [,,,,x,z]=views.find(v=>v[0]==='#wonderpark');
    url.hash='bike/'+x+'/'+z+'/0';
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:90000});
    const result=await p.evaluate(([x,z])=>{
      for(let j=0;j<16;j++)ride.tick(.05);
      const {player:b,key,tick,R,S}=ride;
      const walker=S.getObjectByName('Walker');
      if(ride.mode!=='ride'||Math.hypot(b.x-x,b.z-z)>.08||b.on?.r.i!==568)
        throw Error('Wonder Park landing '+[b.x,b.z,ride.mode,b.on?.r.i]);
      let distance=0,steps=0,drift=0,maxStep=0;
      function walk(x,z){
        const X=b.x,Z=b.z,length=Math.hypot(x-X,z-Z);
        key.w=key.shift=1;
        for(let i=0;i<750;i++){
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
          if(!Number.isFinite(step+offset)||offset>.08||move>.28||step>.16)
            throw Error('Unstable passage at '+[b.x,b.z]+' toward '+[x,z]+' step '+step+' drift '+offset);
          maxStep=Math.max(maxStep,step);
          drift=Math.max(drift,offset);
          distance+=move;
          steps++;
        }
        throw Error('Stopped at '+[b.x,b.z]+' toward '+[x,z]);
      }
      // Past the ticket hump to the south court. Go around the last stone
      // ball before following the shops between the palms and the walls.
      const court=[478,-647];
      const turn=[
        [478,-622],[478,-616.52],[489.6,-616.52],[489.6,-622.06],
        [564,-622.06],[590,-622]
      ];
      const east=[[590,-749.25],[571.37,-749.25]];
      const outward=[...turn,...east];
      const route=[[477,-618],court,...outward,...outward.slice(0,-1).reverse(),
        court,...turn,[590,-698]];
      for(const [i,[a,c]] of route.entries()){
        walk(a,c);
        if(!walker||walker!==S.getObjectByName('Walker')||ride.player!==b||ride.interior)
          throw Error('Lost outdoor walker at '+[a,c]);
        if(i===1||a===571.37||a===590&&c===-622)ride.render();
      }
      ride.render();
      return {distance,steps,legs:route.length,maxStep,drift,gl:R.getContext().getError()};
    },[x,z]);
    assert.equal(result.legs,25);
    assert.ok(result.distance>850&&result.distance<852,JSON.stringify(result));
    assert.equal(result.gl,0);
    // The drop-off lane is one-way westbound. Join 245 from its
    // pavement after the walk, using the regular Drive button.
    await p.click('#bDrive');
    const drive=await p.evaluate(()=>{
      const {player:b,key,tick,R,driving}=ride;
      for(let i=0;i<6;i++)tick(.05);
      const start=[b.x,b.z,b.h,b.on?.r.i],z=b.z;
      if(!driving.active||b.on?.r.i!==245||Math.cos(b.h)<.99||Math.abs(b.z+698)>3)
        throw Error('Unexpected Fuhua Road start '+start);
      let topSpeed=0;
      key.w=1;
      for(let j=0;j<350;j++){
        // Start braking when the remaining distance matches v²/(2a).
        if(b.z<=-749.25+b.v*b.v/22)break;
        tick(.05);
        topSpeed=Math.max(topSpeed,b.v);
      }
      key.w=0;key[' ']=1;
      for(let j=0;j<45;j++)tick(.05);
      key[' ']=0;
      ride.render();
      return {start,topSpeed,x:b.x,z:b.z,v:b.v,distance:z-b.z,road:b.on?.r.i,
        active:driving.active,gl:R.getContext().getError()};
    });
    assert.deepEqual(errors,[]);
    assert.equal(drive.gl,0);
    assert.ok(drive.active&&drive.road===245&&drive.topSpeed>10&&drive.v===0,JSON.stringify(drive));
    assert.ok(drive.distance>48&&Math.abs(drive.z+749.25)<1.3,JSON.stringify(drive));
    console.log(phone?'WebKit':'Chromium',{walk:result,drive});
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
