// Compare the original and new local ground cover on identical terrain,
// using the same road and building cells in one source page.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const original=execFileSync('git',['show','8ae1c91:app.js'],{encoding:'utf8',maxBuffer:4e6});
const start=original.indexOf('function gCell('),stop=original.indexOf('let gx=',start);
assert(start>0&&stop>start);
const baseline=original.slice(start,stop).replace('function gCell','function oldCell');
const touch=!!process.env.WEBKIT;
const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
url.searchParams.set('quality',touch?'compact':'full');
url.hash='campus/gardengate';
(async()=>{
  const browser=await (touch?webkit:chromium).launch(touch?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1060,height:642},
      hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
    await p.addInitScript(()=>{
      const next=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:next(f);
    });
    await p.route('**/app.js',async route=>{
      const response=await route.fetch();
      const body=(await response.text()).replace('function gCell(',baseline+'\nfunction gCell(')
        .replace('window.ride={','window.ride={gCells,oldCell,gCell,doTurf,turf,litter,');
      await route.fulfill({response,body});
    });
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:135000});
    const report=await p.evaluate(async()=>{
      const {gCells,oldCell,gCell,turf,litter,doTurf}=ride;
      const W=await import('./world.js');
      const points=[],views=[];
      for(const r of W.roads){
        if(r.c>8)continue;
        const [x,z]=W.at(r,r.len*.42);
        points.push([Math.floor(x/4),Math.floor(z/4)]);
      }
      for(const [x,z] of [[-998,-52],[-495,586],[-490,797],[691,0],[240,-349],[421,919],[1290,410],[541,566]]){
        views.push([x,z]);
        for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)points.push([Math.floor(x/4)+i,Math.floor(z/4)+j]);
      }
      for(const [x,z] of points){
        gCells.clear();
        const a=oldCell(x,z);
        gCells.clear();
        const b=gCell(x,z);
        for(const k in a)if(a[k].length!==b[k].length||a[k].some((v,i)=>!Object.is(b[k][i],v)))
          throw Error('Mismatch '+[x,z,k]);
      }
      const ms=[[],[]];
      for(let i=0;i<9;i++)for(let j=0;j<2;j++){
        const n=(i+j)%2,f=n?gCell:oldCell;
        gCells.clear();
        const start=performance.now();
        for(let k=0;k<points.length;k+=5)f(...points[k]);
        const elapsed=performance.now()-start;
        if(i>=2)ms[n].push(elapsed);
      }
      let before=0,after=0;
      for(const [x,z] of views){
        doTurf(x,z);
        for(const m of [turf,litter])for(const a of [m.instanceMatrix,m.instanceColor]){
          before+=a.array.byteLength;
          if(!m.count)continue;
          const range=a.updateRanges[0];
          if(range?.start!==0||range.count!==m.count*a.itemSize)throw Error('Missing cover range');
          after+=range.count*a.array.BYTES_PER_ELEMENT;
        }
      }
      return {quality:ride.quality,patches:points.length,sample:Math.ceil(points.length/5),
        ms:ms.map(a=>a.sort((a,b)=>a-b)[3]),views:views.length,before,after};
    });
    console.log(report);
    assert(report.patches>1000&&report.after<report.before);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
