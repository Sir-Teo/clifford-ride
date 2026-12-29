// Drive both ways on every wholly in-estate line from the local survey.
// Requires a local source server. The published game exposes no test hooks.
// This is a diagnostic. Contact on a narrow path or while cornering
// calls for a visual check, and is not by itself a blocked route.
const {chromium}=require('playwright');
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const assert=require('node:assert/strict');

async function run(){
  const directory=process.env.ESTATE_DIR||'dist/estate';
  const html=readFileSync(resolve(directory,'index.html'),'utf8');
  const {r}=JSON.parse(html.split('const site=')[1].split(';\nconst $=')[0]);
  const select=new RegExp(process.env.SELECT||'.');
  const ids=r.flatMap((q,i)=>q.inside&&select.test(String(i))?[i]:[]);
  const quality=process.env.QUALITY||'compact';
  assert.ok(ids.length&&['compact','full'].includes(quality));
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8792/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const page=await browser.newPage({viewport:{width:800,height:530},reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      let seed=66;
      Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
      const frame=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:frame(f);
    });
    await page.route('**/app.js*',async route=>{
      const response=await route.fetch();
      const source=await response.text();
      const body=source.replace('window.ride={',`window.ride={
        advance:walk,safeStart,ramp:(x,z)=>enterRamp(W.tunnel,x,z),
        report:(x,z)=>({
          items:thingH.get(x,z).filter(t=>Math.hypot(t.x-x,t.z-z)<3.1).map(t=>[t.k,t.x,t.z,t.s]),
          walls:wallH.get(x,z).filter(w=>seg(x,z,w.slice(0,2),w.slice(2))[0]<.7)
        }),`);
      assert.notEqual(body,source,'Expected the local ride debug export');
      await route.fulfill({response,body});
    });
    url.searchParams.set('quality',quality);
    url.hash='haiqing';
    await page.goto(url.href);
    await page.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:100000});
    const info=await page.evaluate(async ids=>{
      const W=await import('./world.js');
      const {bike,key,advance,veh}=window.ride;
      // Suppress moving traffic to reproduce contacts with fixed geometry.
      veh.length=0;
      key.w=1;
      function pass(i,dir,guided=false){
        const road=W.roads[i],offset=Math.min(.65,road.w*.26);
        const end=Math.min(1,road.len/6),length=road.len-2*end;
        function target(s){
          const d=dir===1?s+end:road.len-end-s;
          const [x,z]=W.at(road,d);
          // Average the tangent through a bend so the target does not
          // jump across the carriageway on a right-angle turn.
          const [a,b]=W.at(road,d-.96*dir),[A,B]=W.at(road,d+.96*dir);
          const u=A-a,v=B-b,n=Math.hypot(u,v)||1;
          const X=x-v*offset/n,Z=z+u*offset/n,h=Math.atan2(u,-v);
          if(!guided)return [X,Z,h];
          const start=ride.safeStart({x:X,z:Z,h});
          return [start.x,start.z,h];
        }
        // Retry failed lines with the same lateral correction used by the
        // map when a rider lands between parked vehicles and entrances.
        const targets=Array.from({length:Math.ceil(length/.24)+1},(_,j)=>target(j*.24));
        function point(s){
          const m=s/.24,j=Math.min(targets.length-2,Math.floor(m)),t=m-j;
          const [x,z,h]=targets[j],[X,Z]=targets[j+1];
          return [x+t*(X-x),z+t*(Z-z),h];
        }
        const [x,z,h]=point(0);
        Object.assign(bike,{x,z,y:W.ground(x,z),h,p:0,st:0,lean:0,tunnel:ride.ramp(x,z),v:0});
        let s=0,peak=0,off=0,slow=0,last=0;
        const limit=Math.ceil(length*21)+300;
        for(let step=0;step<limit&&length-s>.5;step++){
          const [X,Z]=point(Math.min(length,s+1.74));
          bike.h=Math.atan2(X-bike.x,bike.z-Z);
          advance(.05);
          let err=Infinity,next=s;
          for(let d=s;d<=Math.min(length+.039,s+2.12);d+=.04){
            const [u,v]=point(d);
            const dist=Math.hypot(u-bike.x,v-bike.z);
            if(dist<err){next=d;err=dist}
          }
          s=next;
          if(err>off){off=err;peak=s}
          if(step>20&&bike.v<.88)slow++;
          if(s>last+.18){last=s;slow=0}
          if(err>2||slow>48)break;
        }
        const round=d=>Math.round(d*100)/100;
        const ok=length-s<=.5;
        const stop=ok?{}:{near:ride.report(bike.x,bike.z)},X=bike.x,Z=bike.z;
        const retry=!ok&&!guided?pass(i,dir,true):undefined;
        return {i,dir,ok,retry,off:round(off),at:round(dir===1?peak+end:road.len-end-peak),
          covered:round(s),x:round(X),z:round(Z),...stop};
      }
      const results=ids.flatMap(i=>[pass(i,1),pass(i,-1)]);
      return {results,lines:ids.map(i=>W.roads[i].p),quality:ride.quality,gl:ride.R.getContext().getError()};
    },ids);
    assert.deepEqual(errors,[]);
    assert.equal(info.quality,quality);
    assert.equal(info.gl,0);
    ids.forEach((id,j)=>assert.deepEqual(info.lines[j],r[id].p,'Refresh the local estate index before riding '+id));
    const failures=info.results.filter(t=>!t.ok);
    console.error(quality,info.results.length,'directions,',failures.length,'retries,',
      failures.filter(t=>!t.retry.ok).length,'unfinished after retry');
    process.stdout.write(JSON.stringify({quality,results:info.results})+'\n');
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
