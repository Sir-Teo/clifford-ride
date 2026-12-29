// Compare the parking lookup on the same fitted fleet and approaches.
// RIDE_URL must point at a local source build, not the packed app.
const {chromium,webkit}=require('playwright');
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
const touch=!!process.env.WEBKIT;
url.searchParams.set('quality',touch?'compact':'full');
url.hash='campus/gardengate';
const old=file=>execFileSync('git',['show','0a86f01:'+file],{encoding:'utf8'});
(async()=>{
  const browser=await (touch?webkit:chromium).launch(touch?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
    await p.addInitScript(()=>{
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
    });
    await p.route('**/app.js',async r=>{
      const response=await r.fetch();
      await r.fulfill({response,body:(await response.text()).replace('window.ride={','window.ride={by,')});
    });
    await p.route('**/old-access.js',r=>r.fulfill({contentType:'text/javascript',body:old('car-access.js')}));
    // Count immutable records before the first query materialises buckets.
    for(const version of ['old','new']){
      const src=version==='old'?old('navigation.js'):require('node:fs').readFileSync('navigation.js','utf8');
      const body=src.replace('put(x0,z0,x1,z1,value) {','get links(){return values.length-1},put(x0,z0,x1,z1,value) {');
      await p.route('**/'+version+'-grid.js',r=>r.fulfill({contentType:'text/javascript',body}));
    }
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:150000});
    const results=await p.evaluate(async()=>{
      const [old,now,before,after]=await Promise.all([import('./old-access.js'),import('./car-access.js'),
        import('./old-grid.js'),import('./new-grid.js')]);
      const grids=[before.spatialHash(8),after.spatialHash(8)],poses=[],picks=[old.closestCar,now.closestCar];
      for(const layer of ride.by)for(const t of layer?.a??[]){
        if(t.k===2||t.deckY!=null)continue;
        const {x,z,s}=t;
        for(const h of grids){
          if(h===grids[1]&&t.k===4)now.indexCar(h,t);
          else h.put(x-1.5,z-1.5,x+1.5,z+1.5,t);
        }
        if(t.k!==4)continue;
        for(const [u,v] of [[1.6,0],[-1.6,0],[0,3.1],[0,-3.1]]){
          const a=x+u*Math.cos(s)+v*Math.sin(s),b=z-u*Math.sin(s)+v*Math.cos(s);
          poses.push({x:a,z:b,h:Math.atan2(x-a,b-z)});
        }
      }
      const pass=()=>true,empty=[];
      for(const p of poses){
        if(picks[0](p,grids[0],empty,null,pass)!==picks[1](p,grids[1],empty,null,pass))throw Error('Selection changed '+JSON.stringify(p));
      }
      const times=[[],[]];
      for(let k=0;k<13;k++)for(let j=0;j<2;j++){
        const i=(j+k)%2,pick=picks[i],grid=grids[i],start=performance.now();
        let n=0;
        for(const p of poses)if(pick(p,grid,empty,null,pass))n++;
        const ms=performance.now()-start;
        if(n!==poses.length)throw Error('Lost target');
        if(k>=4)times[i].push(ms);
      }
      return {quality:ride.quality,poses:poses.length,links:grids.map(h=>h.links),ms:times.map(t=>t.sort((a,b)=>a-b)[4])};
    });
    assert.ok(results.poses>=8491*4&&results.links.every(n=>n>0));
    console.log(JSON.stringify(results));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
