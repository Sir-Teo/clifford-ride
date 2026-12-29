// Cross-section diagnostic on the source build. A clear position at
// each station alone cannot prove a continuous steering trajectory.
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
      const {drivingStreet}=await import('./player-drive.js');
      const {laneWidth}=await import('./kornville-lane.js');
      const {driving,veh}=ride;
      if(!driving.active)throw Error('No starter car');
      for(const f of veh)f.x=null;
      const rows=[];
      for(const i of ids){
        const r=W.roads[i];
        if(!drivingStreet(r))continue;
        let count=0,offsets=0;
        const misses=[];
        for(let s=2;s<r.len-2;s+=.75){
          const [x,z,u,v]=W.at(r,s),h=Math.atan2(u,-v);
          const clear=o=>driving.clear(x-v*o,z+u*o,h);
          count++;
          if(clear(0))continue;
          offsets++;
          const width=r.widths?laneWidth(x):r.w;
          let found=false;
          for(let o=.3;o<=width/2-.65;o+=.3){
            if(clear(o)||clear(-o)){found=true;break}
          }
          if(!found)misses.push([s,+x.toFixed(2),+z.toFixed(2)]);
        }
        rows.push({i,count,offsets,misses});
      }
      return {quality:ride.quality,rows};
    },ids);
    const rows=report.rows,failed=rows.filter(q=>q.misses.length);
    const total=key=>rows.reduce((n,q)=>n+q[key],0);
    console.log(JSON.stringify(report));
    console.error(quality,rows.length,'roads',total('count'),'stations',total('offsets'),'offsets',failed.length,'roads to check');
    assert.equal(report.quality,quality);
    assert.deepEqual(errors,[]);
    assert(rows.length>=240&&rows.every(q=>q.count>0));
    assert.deepEqual(failed,[]);
  }finally{await b.close()}
}
audit().catch(e=>{console.error(e);process.exitCode=1});
