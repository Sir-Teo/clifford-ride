// Addresses shared before the interface was reduced still place the player or
// the camera, and the former pages forward to the game.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const links=[['#campus/upper','ride'],['#xueyuan/rail','ride'],['#school/library','ride','library'],['#school/ca/3','ride','ca'],['#showcase/105','ride'],
  ['#walkto/510','ride'],['#lakewalk','ride'],['#bike/-622.4/251.64/1.57','ride'],['#drive','ride'],['#survey/885/35/180/17/67/1.9','air'],
  ['#lakeview','air'],['#pan18','air'],['#rise2019','air'],['#explore/304.5/-340/8','air'],['?quality=map','air']];
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const root=process.env.RIDE_URL||'http://127.0.0.1:8791/',quick=await browser.newPage();
    await quick.route('**/app.js',r=>r.fulfill({contentType:'text/javascript',body:''}));
    for(const page of ['layout.html#corner','dqu.html#1211','tour.html'])  {
      await quick.goto(root+page);await quick.waitForURL(u=>!/\.html/.test(u.pathname));await quick.waitForSelector('#view');
    }
    await quick.close();console.log('former pages forward');
    for(const [link,mode,room] of process.env.LINK?links.filter(l=>l[0]===process.env.LINK):links){
      const p=await browser.newPage({viewport:{width:640,height:400},reducedMotion:'reduce'}),errors=[];
      p.setDefaultTimeout(240000);p.on('pageerror',e=>errors.push(e.message));
      await p.addInitScript(()=>{const raf=requestAnimationFrame;window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)});
      await p.goto(root+(link[0]==='#'?'?quality=compact'+link:link));
      if(link[0]==='?'){await p.waitForSelector('#startMap .qfStart');assert.equal(new URL(p.url()).search,'')}
      else{
        await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'));
        const s=await p.evaluate(()=>{for(let i=0;i<90;i++)ride.tick(.05);ride.render();return {mode:ride.mode,room:ride.interior,error:ride.R.getContext().getError(),menu:!document.getElementById('pause').hidden}});
        assert.deepEqual([s.mode,s.error,s.menu],[mode,0,false],link);if(room)assert.equal(s.room,room,link);
      }
      assert.deepEqual(errors,[],link);console.log(link,'passed');
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
