// RIDE_URL=http://127.0.0.1:8792/ CHROMIUM_PATH=/usr/bin/chromium node tests/lakeview-loop.cjs
// Optional arguments are bookmark hashes. Set QUALITY=compact to run one profile.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');

// Quarter circles include both tangent points. Keep far enough left to
// pass the parked cars on 12th and 18th, then use the east side of 622.
const arc=(x,z,r,a,sign)=>Array.from({length:13},(_,i)=>{
  const t=(a+sign*i/12)*Math.PI/2;
  return [x+r*Math.cos(t),z+r*Math.sin(t)];
});
const promenade=[...arc(-186.5,870.5,9,-1,1),...arc(-186.5,910,9,0,1),[-212.85,919]];
const paths={
  '#hujing':[[-102,512.57],...arc(112.8,507.3,5,1,-1),
    ...arc(112.3,348.7,5,0,-1),[-114.5,343.315]],
  '#kywalk':[...arc(-258,842.3,5,-1,1),[-253,844.1]],
  '#lakebend':promenade,
  // The connecting rides begin on the original road bookmarks. Turn
  // through the gap in the palms before joining the promenade.
  '#hujing1':[...arc(-203,855.25,4,-1,1),...arc(-195,857.5,4,2,-1),...promenade],
  '#kangyi':[[-175.3,648.24]]
};

async function run(browser,hash,quality){
  const page=await browser.newPage({viewport:{width:800,height:500}});
  page.setDefaultTimeout(180000);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  try{
    // Keep the game physics, moving traffic and collisions running with
    // a fixed clock. Rendering every intermediate simulation tick is unnecessary.
    await page.addInitScript(()=>{
      const raf=window.requestAnimationFrame;
      window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn);
      for(const k of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced'])
        WebGL2RenderingContext.prototype[k]=()=>{};
      let seed=66;
      Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    });
    const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8792/');
    url.searchParams.set('quality',quality);
    url.hash=hash;
    await page.route('https://fonts.googleapis.com/**',r=>r.abort());
    await page.goto(url.href);
    await page.waitForFunction(()=>!document.getElementById('load')||document.getElementById('load').classList.contains('failed'));
    assert.equal(await page.locator('#load').count(),0,errors.join('\n')||'Boot failed');
    const {rideStart}=await import('../ride-starts.js');
    const start=rideStart(hash);
    assert.ok(start&&paths[hash],hash);
    const initial=await page.evaluate(()=>({mode:ride.mode,quality:ride.quality,x:ride.bike.x,z:ride.bike.z,h:ride.bike.h}));
    console.log(hash,initial);
    assert.equal(initial.mode,'ride');
    assert.equal(initial.quality,quality);
    assert.ok(Math.hypot(initial.x-start.x,initial.z-start.z)<.1&&Math.abs(initial.h-start.h)<.01);
    const result=await page.evaluate(({points,street})=>{
      const b=ride.bike,held=new Set(),used=new Set();
      function key(k,on){
        if(held.has(k)===on)return;
        document.body.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{key:k,bubbles:true}));
        if(on){held.add(k);used.add(k)}else held.delete(k);
      }
      const line=[[b.x,b.z],...points];
      let distance=0,drift=0,index=1,stuck=0,worst,contact=0;
      for(let step=0;step<3600&&index<line.length;step++){
        const [x,z]=line[index],remaining=Math.hypot(b.x-x,b.z-z);
        const radius=index===line.length-1 ? .33 : street ? 2.43 : 1.52;
        if(remaining<radius){index++;continue}
        // Track the current segment rather than aiming at a distant
        // junction and drifting into 12th Street's parked cars.
        const [a,c]=line[index-1],length=Math.hypot(x-a,z-c);
        const along=((b.x-a)*(x-a)+(b.z-c)*(z-c))/length;
        const t=Math.min(1,(along+(street?6:3.2))/length);
        const aim=Math.atan2(a+t*(x-a)-b.x,b.z-c-t*(z-c))-b.h;
        const turn=Math.atan2(Math.sin(aim),Math.cos(aim))-.145*b.v*Math.tan(b.st)/1.12;
        const speed=street&&remaining>8?5.5:2.46;
        key('w',b.v<speed);
        key('s',b.v>speed+.3);
        key('a',turn<-.026);
        key('d',turn>.026);
        const X=b.x,Z=b.z;
        ride.tick(.05);
        const moved=Math.hypot(b.x-X,b.z-Z);
        if(!Number.isFinite(moved+b.y+b.h+b.v))throw Error('Non-finite bike pose');
        // A collision corrects the proposed displacement. Compare
        // the actual step with the one implied by speed and heading.
        if(Math.hypot(b.x-X-Math.sin(b.h)*b.v*.05,b.z-Z+Math.cos(b.h)*b.v*.05)>.005)contact++;
        distance+=moved;
        stuck=moved<.006?stuck+1:0;
        if(stuck>30)break;
        let gap=Infinity;
        for(let j=Math.max(1,index-6);j<=Math.min(index+1,line.length-1);j++){
          const [a,c]=line[j-1],[u,v]=line[j],dx=u-a,dz=v-c;
          const f=Math.max(0,Math.min(1,((b.x-a)*dx+(b.z-c)*dz)/(dx*dx+dz*dz)));
          gap=Math.min(gap,Math.hypot(b.x-a-dx*f,b.z-c-dz*f));
        }
        if(gap>drift){drift=gap;worst=[b.x,b.z]}
      }
      for(const k of held)key(k,false);
      return {index,x:b.x,z:b.z,distance,drift,worst,contact,keys:[...used]};
    },{points:paths[hash],street:hash==='#hujing'});
    console.log(hash,quality,result);
    assert.equal(result.index,paths[hash].length+1);
    assert.ok(result.distance>=({'#hujing':625,'#kywalk':41,'#lakebend':116,'#hujing1':280,'#kangyi':154})[hash]);
    assert.ok(result.drift<1);
    if(hash==='#hujing')assert.deepEqual(result.keys.sort(),['a','d','s','w']);
    assert.equal(result.contact,0);
    assert.deepEqual(errors,[]);
  }finally{await page.close()}
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--use-angle=swiftshader']});
  try{
    const hashes=process.argv.slice(2);
    for(const hash of hashes.length?hashes:Object.keys(paths))
      for(const q of process.env.QUALITY?[process.env.QUALITY]:['compact','full'])await run(browser,hash,q);
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
