// Local full and phone checks. Seed each route once in the same scene.
// Every leg, including the return from the two hydrants, uses walk input.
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
      function start(x,z,height){
        Object.assign(b,{x,z,h:Math.PI,y:ground(x,z)+height});
        for(let i=0;i<16;i++)tick(.05);
        maxStep=turns=0;
      }
      function finish(){
        key.w=key.shift=0;
        ride.render();
        return {turns,maxStep,gl:R.getContext().getError()};
      }
      function walk(x,z){
        key.w=key.shift=1;
        for(let j=0;j<900;j++){
          const d=Math.hypot(x-b.x,z-b.z);
          if(d<.002){
            if(!walker||walker!==S.getObjectByName('Walker')||ride.player!==b||ride.interior)
              throw Error('Lost the outdoor walker at '+[x,z]);
            return;
          }
          b.h=Math.atan2(x-b.x,b.z-z);
          const y=b.y;
          tick(Math.min(.05,d/5.4));
          maxStep=Math.max(maxStep,Math.abs(b.y-y));
        }
        throw Error('Stopped at '+[b.x,b.z]+' heading for '+[x,z]);
      }
      const lane=roads[498],[[x,z]]=lane.p;
      start(x,z,.15);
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
      const western=finish();

      // School stop → 福怡路 zebra → 绿怡南路 → 青怡路 gate and
      // hydrant → the open parking bay at 1101. Retrace every turn.
      const stop=[-498.8,76.7];
      // Stay between the two traffic streams when retracing the long
      // stretch between bays. Leave vehicles and collisions enabled.
      const outward=[
        [-476.9,76.7],[-476.9,90.2],[-335,89.47],[-313.3,89.5],
        [-313.3,107],[-313.3,89.5],[-307.25,89.34],[-307.25,99.86],
        [-307.25,89.34],[-240.66,88.98],[-240.66,99.39]
      ];
      start(...stop,.25);
      for(const [u,v] of [...outward,...outward.slice(0,-1).reverse(),stop]){
        walk(u,v);
        if(++turns%3===1)ride.render();
      }
      return {western,hydrants:finish()};
    });
    assert.deepEqual(errors,[]);
    assert.equal(result.western.turns,17);
    assert.ok(result.western.maxStep<.16);
    assert.equal(result.western.gl,0);
    assert.equal(result.hydrants.turns,22);
    assert.ok(result.hydrants.maxStep<.16);
    assert.equal(result.hydrants.gl,0);
    console.log(phone?'WebKit':'Chromium',result);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
