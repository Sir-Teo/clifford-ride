// Pictures lose the mip levels out of reach. The view must not change.
//   RIDE_URL=http://127.0.0.1:8791/ node tests/art-residency.cjs compact
// At each camera: every picture at full size, then only what this view
// needs, then the same frame compared pixel by pixel. Afterwards ride 学院路
// and two more streets at 50 km/h, then at 140, and time the work in each
// frame. VIEWS=0 rides only.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const mode=process.argv[2]||'compact',times=(process.env.TIMES||'0,1,2').split(',').map(Number);
// x, z, eye height, then the point looked at and its height, and the lens.
const cameras={gate:[262,-154,2,300,-154,5,50],square:[304.5,-300,2.3,304.5,-340,4,63],
  road:[240,-420,1.9,240,-300,2,60],plaza:[303,-140,1.7,307,-175,6,50],lake:[-60,250,2.2,40,190,3,60],
  aerial:[300,120,260,300,-200,0,50],near:[262,-146,1.5,262,-141,.3,45],tele:[240,-420,1.9,240,-300,2,18]};
(async()=>{
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
  url.searchParams.set('quality',mode);url.hash='no2';
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const page=await browser.newPage({viewport:mode==='compact'?{width:390,height:844}:{width:640,height:360}});
  page.setDefaultTimeout(600000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(/INVALID_|GL_INVALID|shader error/i.test(m.text()))errors.push(m.text().slice(0,300))});
  await page.route('https://fonts.googleapis.com/**',r=>r.abort());
  await page.addInitScript(()=>{const raf=requestAnimationFrame;window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)});
  await page.goto(url.href);
  await page.waitForFunction(()=>!document.querySelector('#load')||document.querySelector('#load.failed'));
  await page.evaluate(async()=>{window.__W=await import('/world.js')});
  let bad=0;
  const rides=[];
  if(process.env.VIEWS!=='0')for(const time of times)for(const [name,view] of Object.entries(cameras)){
    const r=await page.evaluate(async([[x,z,h,X,Z,H,f],time])=>{
      const shot=async()=>{ride.render();const i=new Image();i.src=ride.R.domElement.toDataURL();await i.decode();
        const c=new OffscreenCanvas(i.width,i.height),g=c.getContext('2d');g.drawImage(i,0,0);return g.getImageData(0,0,i.width,i.height).data};
      const size=()=>{let s=0;for(const e of ride.art.entries)if(e.ready)for(let l=e.level;l<e.levels;l++)s+=4*Math.max(1,e.w>>l)*Math.max(1,e.h>>l);return s/2**20};
      ride.setTime(time);ride.hop(x,z,Math.atan2(X-x,z-Z));ride.tick(.02);
      const c=ride.cam,lens=c.fov;
      c.position.set(x,__W.ground(x,z)+h,z);c.up.set(0,1,0);c.lookAt(X,__W.ground(X,Z)+H,Z);c.fov=f;c.updateProjectionMatrix();c.updateMatrixWorld(true);
      ride.render();
      await ride.art.settle(c,true);const a=await shot(),full=size();
      await ride.art.settle(c);const b=await shot(),now=size();
      c.fov=lens;c.updateProjectionMatrix();
      let changed=0,max=0;
      for(let i=0;i<a.length;i+=4){let d=0;for(let k=0;k<3;k++)d=Math.max(d,Math.abs(a[i+k]-b[i+k]));if(d)changed++;if(d>max)max=d}
      return {changed,of:a.length/4,max,full:full.toFixed(1),now:now.toFixed(1)};
    },[view,time]);
    console.log(name+'-'+time,`${r.changed} of ${r.of} pixels differ, by ${r.max} at most; ${r.full} MB -> ${r.now} MB`);
    if(r.max>3)bad++;
  }
  for(const speed of [14,39]){
  const ride=await page.evaluate(async speed=>{
    const A=ride.art,{sharpestLevel,lensOf}=await import('/art-residency.js'),c=ride.cam,work=[],route=[[238,-560],[238,350],[-120,490],[-560,-60]];
    let frames=0,late=0,most=0;
    c.position.set(...[route[0][0],0,route[0][1]]);c.updateMatrixWorld(true);await A.settle(c);
    const before=A.stats.jobs;
    for(let k=1;k<route.length;k++){
      const [x,z]=route[k-1],[X,Z]=route[k],n=Math.ceil(Math.hypot(X-x,Z-z)/(speed/30));
      for(let i=0;i<n;i++){
        const start=performance.now(),u=i/n,px=x+(X-x)*u,pz=z+(Z-z)*u;
        c.position.set(px,__W.ground(px,pz)+2.2,pz);c.lookAt(X,c.position.y,Z);c.updateMatrixWorld(true);
        const a=performance.now();A.update(c);work.push(performance.now()-a);
        // Would this frame have shown a level which is not there?
        const l=lensOf(c,ride.R.domElement.height);let missing=0;
        for(const e of A.entries){
          if(e.fixed||!e.level||!e.users.length)continue;
          let need=99;
          for(const q of e.users)for(const b of q.boxes)need=Math.min(need,sharpestLevel(q.texels,b.distanceToPoint(c.position),l));
          if(need<e.level)missing++;
        }
        frames++;if(missing)late++;most=Math.max(most,missing);
        await new Promise(r=>setTimeout(r,Math.max(0,33-(performance.now()-start))));
      }
    }
    work.sort((a,b)=>b-a);
    return {frames,jobs:A.stats.jobs-before,late,most,worst:work.slice(0,6).map(v=>+v.toFixed(1)),median:+work[work.length>>1].toFixed(2)};
  },speed);
  console.log('ride at',speed,'m/s',JSON.stringify(ride));
  rides.push(ride);
  }
  await browser.close();
  console.log(errors.slice(0,8).join('\n'));
  assert.equal(errors.length,0);
  assert.equal(bad,0,'a picture changed');
  for(const r of rides)assert.ok(r.late<=r.frames*.01,'pictures arrived late');
})().catch(e=>{console.error(e);process.exit(1)});
