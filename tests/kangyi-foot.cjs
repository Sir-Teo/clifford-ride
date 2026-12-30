// One uninterrupted return walk along 福怡路 and another outside the
// pool. The five landings are resolved from the guide's actual lenses.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit}=require('playwright');
const shots=process.env.SHOTS;
const poses=[
  [-506,367,263,9,61,2.4],[-510,391,271,8,65,2.15],[-512,413,276,14,71,2.2],
  [-507,461,271,11,69,2.28],[-171,502,269,-5,54,1.85]
].map(p=>'#survey/'+p.join('/'));
async function run(touch){
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['localhost','127.0.0.1','[::1]'].includes(url.hostname));
  const quality=touch?'compact':'full';
  url.hash=poses[0];url.searchParams.set('quality',quality);
  const browser=await (touch?webkit:chromium).launch(touch?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1060,height:642},
      hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const f=window.requestAnimationFrame;
      window.requestAnimationFrame=cb=>cb.name==='frame'?0:f(cb);
    });
    await p.route('**/app.js',async r=>{
      const response=await r.fetch(),source=await response.text();
      const body=source.replace('window.ride={','window.ride={surveyFoot,placePlayer,siteLook,');
      assert.notEqual(body,source);await r.fulfill({response,body});
    });
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:150000});
    if(touch)await p.tap('#bRideHere');else await p.click('#bRideHere');
    const result=await p.evaluate(async({poses,save})=>{
      const W=await import('./world.js');
      const {key,player:b,tick,render,R,surveyFoot,siteLook,placePlayer}=ride;
      const spots=poses.map(hash=>{
        const [x,z,,,,y]=hash.slice(8).split('/').map(Number);
        const pos=surveyFoot(siteLook(hash),W.ground(x,z)+y);
        if(!pos)throw Error('Missing landing '+hash);
        return pos;
      });
      const frames=[],walker=ride.S.getObjectByName('Walker');
      let step=0,distance=0;
      function capture(i){
        const {x,z,h}=spots[i];
        if(Math.hypot(b.x-x,b.z-z)>.02)throw Error('Missed '+i+' at '+[b.x,b.z]);
        b.h=h;key.w=key.shift=0;
        for(let j=0;j<16;j++)tick(.05);
        render();
        if(ride.mode!=='ride'||R.getContext().getError()||!walker||walker!==ride.S.getObjectByName('Walker'))throw Error('Scene');
        frames.push({x,z,h,calls:R.info.render.calls,tris:R.info.render.triangles,
          image:save?R.domElement.toDataURL('image/jpeg',.9):null});
      }
      function walk(x,z){
        const start=Math.hypot(x-b.x,z-b.z);
        key.w=key.shift=1;
        for(let i=0;i<Math.ceil(start/.27)+8;i++){
          const d=Math.hypot(x-b.x,z-b.z);
          if(d<.01){distance+=start;key.w=key.shift=0;return}
          b.h=Math.atan2(x-b.x,b.z-z);
          const y=b.y;tick(Math.min(d/5.4,.05));
          step=Math.max(step,Math.abs(b.y-y));
        }
        throw Error('Blocked at '+[b.x,b.z]+' toward '+[x,z]);
      }
      for(let i=0;i<12;i++)tick(.05);
      if(!location.hash.startsWith('#bike/'))throw Error(location.hash);
      capture(0);
      for(let i=1;i<4;i++){walk(spots[i].x,spots[i].z);capture(i)}
      walk(spots[0].x,spots[0].z);
      const villas=distance;
      placePlayer(spots[4]);
      for(let i=0;i<12;i++)tick(.05);
      capture(4);
      walk(-212.4,491.85);walk(-216.5,489);walk(-212.4,491.85);walk(spots[4].x,spots[4].z);
      return {frames,villas,pool:distance-villas,step};
    },{poses,save:!!shots});
    if(shots)result.frames.forEach(({image},i)=>fs.writeFileSync(shots+'/'+quality+i+'.jpg',Buffer.from(image.split(',')[1],'base64')));
    for(const frame of result.frames)delete frame.image;
    console.log(quality,result);
    assert.ok(Math.abs(result.villas-182.4)<.01&&result.pool>82&&result.step<.2);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
(async()=>{for(const touch of [false,true])await run(touch)})().catch(e=>{console.error(e);process.exitCode=1});
