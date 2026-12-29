// Cross the five groves and two paved courts in a single out-and-back
// walk. The side streets meet at 湖景路. Only the starting pose is seeded.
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
      const {hujingCourts,hujingGreens}=await import('./hujing-courts.js');
      if(!D.hujing)throw Error('Missing 湖景居');
      const {player:b,tick,key,R,S}=ride;
      const walker=S.getObjectByName('Walker');
      // Follow the west pavement of 622 between the ends of the lanes.
      const end=i=>{
        const [x,z]=roads[i].p.at(-1);
        return [x-4.85,z];
      };
      const route=[end(654)];
      const lane=(i,x)=>{
        const [[a,c],[u,v]]=roads[i].p;
        return [x,c+(v-c)*(x-a)/(u-a)];
      };
      const blocks=[[654,655],[657,16],[669,668],[665,664],[661,660]];
      let seats=0;
      for(const [i,[x,z]] of hujingGreens.entries()){
        const [north,south]=blocks[i];
        // Pass on the kerb side of the hydrant and bins above 667.
        if(north===665)route.push([111.6,503],[112.34,505.8],[112.34,509.1],[111.65,512.3]);
        if(i)route.push(end(north));
        // Pass beside each bench, then cross the open middle of the grove.
        route.push(lane(north,x-2.6),[x-2.6,z],[x,z,'grove'],[x+2.6,z],lane(south,x+2.6));
        for(const side of [-1,1]){
          const row=z+side*3;
          if(walls.some(([a,c,u,v])=>a<x-.9&&u>x+.9&&Math.abs(c-row)<.01&&Math.abs(v-row)<.01))seats++;
        }
        const court=hujingCourts.find(c=>Math.abs(c.z-z)<.1);
        if(court){
          route.push(lane(south,court.x),[court.x,court.z,'court'],lane(north,court.x),end(north));
        }else route.push(end(south));
      }
      let distance=0,maxStep=0,drift=0,peak,groves=0,courts=0;
      function walk([x,z,type]){
        const X=b.x,Z=b.z,length=Math.hypot(x-X,z-Z);
        distance+=length;
        for(let i=0;i<Math.ceil(length/.27)+10;i++){
          const d=Math.hypot(x-b.x,z-b.z);
          if(d<.01){
            if(type==='court'){
              const lift=b.y-ground(b.x,b.z);
              if(Math.abs(lift-.14)>.01)throw Error('Wrong court height '+[x,z,lift]);
              courts++;
            }
            if(type==='grove')groves++;
            if(type)ride.render();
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
      Object.assign(b,{x,z,h:-Math.PI/2,y:ground(x,z)+.13});
      for(let i=0;i<16;i++)tick(.05);
      key.w=key.shift=1;
      for(const point of route.slice(1))walk(point);
      for(const point of route.slice(0,-1).reverse())walk(point);
      key.w=key.shift=0;
      ride.render();
      return {groves,courts,seats,distance,maxStep,peak,drift,gl:R.getContext().getError(),
        same:!!walker&&walker===S.getObjectByName('Walker')};
    });
    assert.deepEqual(errors,[]);
    console.log(phone?'WebKit':'Chromium',result);
    assert.ok(result.distance>3500&&result.maxStep<.17&&result.same);
    assert.deepEqual([result.groves,result.courts,result.seats],[10,4,10]);
    assert.equal(result.gl,0);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
