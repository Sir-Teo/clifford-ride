// Rehearse low-speed turns at shared survey vertices. Use a local source server.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');

async function audit(){
  const html=readFileSync(resolve(process.env.ESTATE_DIR||'dist/estate','index.html'),'utf8');
  const {r}=JSON.parse(html.split('const site=')[1].split(';\nconst $=')[0]);
  const ids=r.flatMap((road,id)=>road.inside?[id]:[]);
  const touch=!!process.env.WEBKIT,quality=touch?'compact':'full';
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  url.searchParams.set('quality',quality);
  url.hash='drive';
  const b=await (touch?webkit:chromium).launch(touch?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await b.newPage({viewport:touch?{width:390,height:844}:{width:1060,height:642},
      hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const frame=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:frame(f);
    });
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:150000});
    const report=await p.evaluate(async ids=>{
      const W=await import('./world.js');
      const {junctions,tryTurn}=await import('./tools/turn-path.js');
      const {driving,veh}=ride;
      if(!driving.active)throw Error('No starter car');
      for(const f of veh)f.x=null;
      const rear=driving.actor.axles?.rear;
      const rows=junctions(W.roads,ids).map(turn=>tryTurn(turn,driving.clear,rear));
      return {quality:ride.quality,rear,rows};
    },ids);
    const rows=report.rows,failed=rows.filter(q=>!q.start);
    console.log(JSON.stringify(report));
    console.error(quality,rows.length,'turns',rows.filter(q=>q.start&&q.attempts>1).length,'alternatives',failed.length,'to check');
    assert.equal(report.quality,quality);
    assert.deepEqual(errors,[]);
    assert(Number.isFinite(report.rear)&&report.rear>1);
    assert(rows.length>=1243);
    assert.deepEqual(failed,[]);
  }finally{await b.close()}
}
audit().catch(e=>{console.error(e);process.exitCode=1});
