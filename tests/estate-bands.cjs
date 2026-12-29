// Compare the live street selection with the former linear scan. Route the
// local source only, so neither the layers nor a test API ship to players.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

async function check(browser,quality){
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  url.searchParams.set('quality',quality);
  url.hash='campus/gardengate';
  const p=await browser.newPage({viewport:{width:1032,height:632}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
    const raf=window.requestAnimationFrame;
    window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
  });
  await p.route('**/app.js*',async route=>{
    const response=await route.fetch(),source=await response.text();
    const body=source.replace('window.ride={','window.ride={layers,MI,');
    assert.notEqual(body,source);
    await route.fulfill({response,body});
  });
  await p.goto(url.href);
  await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:120000});
  const result=await p.evaluate(async()=>{
    const {selectBand,closeToOrbit}=await import('./distance.js');
    const {layers,MI}=ride,sets=[...new Set(layers.map(l=>l.o))];
    const poses=[[305,-350],[-139,87],[537,498],[1100,351],[-652,392],[74,828],
      [505,-813],[-514,698],[-476,-765],[301,-209],[-455,-49],[-335,-194]];
    const rows=[];
    let count=0,verified=0;
    const states=layers.map(l=>({...l,instances:{add(i){rows[count++]=i}}}));
    function scan(l,x,z,near,far,orbit,eye){
      const A=l.o.a,lo=near*near,hi=far*far;
      for(let i=0,c=0;i<A.length&&c<l.max;i++){
        const p=A[i],dx=p.x-x,dz=p.z-z,d=dx*dx+dz*dz;
        if(d<lo||d>=hi)continue;
        if(orbit&&closeToOrbit(eye,p)!==(l.near===0))continue;
        l.instances.add(i);
        c++;
      }
    }
    for(const [x,z] of poses)for(const l of states){
      for(const orbit of l.o.a[0].k<2?[false,true]:[false]){
        const eye=orbit?{x:x+12,z:z-11,radiusSq:1024}:null;
        const args=[l,x,z,orbit?0:l.near,orbit?MI:l.far,orbit,eye];
        count=0;
        scan(...args);
        const before=rows.slice(0,count);
        count=0;
        selectBand(...args);
        if(count!==before.length||before.some((k,i)=>rows[i]!==k))
          throw Error('Distance band differs at '+[x,z,l.near,l.far,orbit]);
        verified++;
      }
    }
    // Time just the row selection. Alternate which implementation goes first.
    function time(f){
      const t=performance.now();
      for(const [x,z] of poses)for(const l of states){
        count=0;
        f(l,x,z,l.near,l.far,false,null);
      }
      return (performance.now()-t)/poses.length;
    }
    const base=[],after=[];
    for(let round=0;round<9;round++){
      if(round%2===0){base.push(time(scan));after.push(time(selectBand))}
      else{after.push(time(selectBand));base.push(time(scan))}
    }
    const median=v=>v.sort((a,b)=>a-b)[4];
    return {verified,bytes:sets.reduce((s,o)=>s+o.bounds.byteLength,0),
      scanMs:median(base),groupedMs:median(after)};
  });
  assert.deepEqual(errors,[]);
  assert.ok(result.verified>500&&result.bytes<160*1024);
  console.log(quality,result);
  await p.close();
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    for(const quality of ['compact','full'])await check(browser,quality);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
