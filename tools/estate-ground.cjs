// Compare the original full scan to the current ground lookup on a local
// source server. The baseline uses the same terrain, routes and patches.
const {chromium,webkit}=require('playwright');
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
const baseline=execFileSync('git',['show','bb98f4b:road-surface.js']);
(async()=>{
  const phone=!!process.env.WEBKIT;
  const browser=await (phone?webkit:chromium).launch(phone?{}:{executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try {
    const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1060,height:642},hasTouch:phone,isMobile:phone});
    p.on('console',m=>console.log(m.text()));
    await p.route('**/bench.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await p.route('**/baseline.js',r=>r.fulfill({contentType:'text/javascript',body:baseline}));
    await p.goto(new URL('bench.html',url).href);
    await p.evaluate(async()=>{
      const W=await import('./world.js'),data=await (await fetch('./data/world.json')).json();
      W.setData(data);W.prepRoads();
      // Load both samples in fresh modules. world.js has already set up its own copy.
      const tests=await Promise.all([import('./baseline.js'),import('./road-surface.js?candidate')]);
      for(const t of tests)t.setSurface(W.terr,W.box,data.cause,W.roads[713].p);
      if(tests[0].cause.length!==4)throw Error('Expected four causeways');
      const sets=[[],[],[],[],[],[],[]],labels=['world','roads','reservoir','plain','avenue','lake','nearby'];
      let seed=95;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
      for(let i=0;i<32768;i++){
        sets[0].push(-2350+4690*rand(),-1900+3755*rand());
        const r=W.roads[Math.floor(rand()*W.roads.length)],d=rand()*r.len;
        if(!r.p[1])throw Error('Missing road endpoints');
        const [x,z,u,v]=W.at(r,d),w=(rand()-.5)*r.w;
        sets[1].push(x+v*w,z-u*w);
        for(let j=0;j<tests[0].cause.length;j++){
          const {x0,x1,z0,z1,p,w}=tests[0].cause[j];
          const k=Math.floor(rand()*(p.length-1)),s=rand();
          const a=p[k],b=p[k+1],dx=b[0]-a[0],dz=b[1]-a[1],f=(rand()-.5)*3*w/Math.hypot(dx,dz);
          sets[j+2].push(a[0]+s*dx+f*dz,a[1]+s*dz-f*dx);
          if(i%4===j)sets[6].push(x0-32+(x1-x0+64)*rand(),z0-32+(z1-z0+64)*rand());
        }
      }
      for(let j=0;j<sets.length;j++){
        const points=new Float64Array(sets[j]);
        for(let i=0;i<points.length;i+=2){
          const x=points[i],z=points[i+1],h=tests[0].ground(x,z);
          if(!Object.is(W.ground(x,z),h)||!Object.is(tests[1].ground(x,z),h))throw Error('mismatch '+[x,z,h]);
        }
        function run(f){
          const start=performance.now();let sum=0;
          for(let round=0;round<(j===2||j===3?4:10);round++)
            for(let i=0;i<points.length;i+=2)sum+=f(points[i],points[i+1]);
          if(!Number.isFinite(sum))throw Error('Non-finite terrain sum');
          return performance.now()-start;
        }
        const times=tests.map(()=>[]);
        for(let i=0;i<11;i++)for(let k=0;k<tests.length;k++){
          const n=(i+k)%tests.length;
          const t=run(tests[n].ground);if(i>=2)times[n].push(t);
        }
        console.log(labels[j],points.length/2,'points, median ms before and after',JSON.stringify(times.map(a=>+a.sort((x,y)=>x-y)[4].toFixed(2))));
      }
    });
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
