// Leave the name stone via Walk nearby, then follow 687 to the north
// circle and walk out on 241. The photo and the street share one scene.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const {writeFileSync}=require('node:fs');
const {join}=require('node:path');
const nightFrame=require('./night-frame.cjs');

async function run(){
  const phone=!!process.env.WEBKIT;
  const quality=phone?'compact':process.env.QUALITY||'full';
  const browser=await (phone?webkit:chromium).launch(phone?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
  });
  try{
    const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1024,height:600},
      hasTouch:phone,isMobile:phone,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const next=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:next(f);
    });
    const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
    url.searchParams.set('quality',quality);
    url.hash='horizon';
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:90000});
    async function shot(id){
      const save=!!process.env.RIDE_PROOF;
      const {image,mode,gl}=await p.evaluate(save=>{
        for(let i=0;i<7;i++)ride.tick(.05);
        ride.render();
        const {R,mode}=ride;
        return {mode,image:save?R.domElement.toDataURL().split(',')[1]:null,gl:R.getContext().getError()};
      },save);
      assert.equal(gl,0);
      assert.equal(mode,id==='horizon'?'air':'ride');
      if(save){
        writeFileSync(join(process.env.RIDE_PROOF,quality+'-'+id+'.png'),Buffer.from(image,'base64'));
        await nightFrame(p,quality,id);
      }
    }
    await shot('horizon');
    await p.click('#gardenRide');
    await shot('tianhuroad');
    assert.equal(new URL(p.url()).hash,'#tianhuroad');
    const {rideStart}=await import('../ride-starts.js');
    const start=rideStart('#tianhuroad'),end=rideStart('#tianhu');
    const W=await import('../world.js');
    W.setData(require('../data/world.json'));
    W.prepRoads();
    const path=[...W.roads[687].p.slice(0,4).reverse(),...W.roads[240].p.slice(4,11).reverse(),[end.x,end.z]];
    const result=await p.evaluate(({start,path})=>{
      const {player:b,tick,R,S,key}=ride;
      const walker=S.getObjectByName('Walker');
      const offset=Math.hypot(start.x-b.x,start.z-b.z);
      let travelled=0,delta=0;
      key.w=key.shift=1;
      for(const [x,z] of path){
        const n=Math.ceil(Math.hypot(b.x-x,b.z-z)/.27)+8;
        for(let i=0;i<n;i++){
          const d=Math.hypot(b.x-x,b.z-z);
          if(d<.01)break;
          const a=b.x,c=b.z,y=b.y;
          b.h=Math.atan2(x-b.x,b.z-z);
          tick(Math.min(.05,d/5.4));
          travelled+=Math.hypot(b.x-a,b.z-c);
          delta=Math.max(delta,Math.abs(b.y-y));
        }
        if(Math.hypot(b.x-x,b.z-z)>.01)throw Error('Blocked on approach '+[b.x,b.z,x,z]);
      }
      key.w=key.shift=0;
      ride.render();
      return {offset,travelled,delta,same:!!walker&&S.getObjectByName('Walker')===walker,gl:R.getContext().getError()};
    },{start,path});
    console.log(phone?'WebKit':'Chromium',quality,result);
    assert.deepEqual(errors,[]);
    assert.ok(result.offset<.1&&result.travelled>127&&result.delta<.13&&result.same);
    assert.equal(result.gl,0);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
