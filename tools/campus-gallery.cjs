// Render the three contact sheets used by the walk directory. Run against
// the source server, with Playwright and CHROMIUM_PATH as in campus-walk.
const {chromium}=require('playwright');
const {writeFileSync}=require('node:fs');
const {join}=require('node:path');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:{width:864,height:486},reducedMotion:'reduce'});
    p.setDefaultTimeout(120000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const request=requestAnimationFrame;
      window.requestAnimationFrame=fn=>{
        if(fn.name!=='frame')return request(fn);
        window.drawRoom=fn;
        return 0;
      };
    });
    const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
    url.searchParams.set('quality','compact');
    url.hash='walkschool';
    await p.goto(url.href,{waitUntil:'domcontentloaded'});
    await p.waitForSelector('#load',{state:'detached'});
    await p.evaluate(()=>{
      ride.veh.length=0;
      for(let i=0;i<70;i++)ride.tick(.05);
    });
    for(const section of ['grounds','indoors','xueyuan']){
      if(process.env.SECTION&&process.env.SECTION!==section)continue;
      const sheet=await p.evaluate(async section=>{
        const {campusStops}=await import('./campus-grounds.js');
        const {streetStops}=await import('./campus-street.js');
        const {schoolDirectory}=await import('./school-directory.js');
        const ids=section==='indoors'?schoolDirectory.map(s=>s[0]):
          (section==='grounds'?campusStops:streetStops).map(s=>s.id);
        const w=288,h=162,canvas=document.createElement('canvas');
        canvas.width=w*5;canvas.height=h*Math.ceil(ids.length/5);
        const ctx=canvas.getContext('2d',{alpha:false});
        ctx.imageSmoothingQuality='high';
        const $=id=>document.getElementById(id);
        const avatar=ride.S.getObjectByName('Walker');
        const sunset=new Set(['arcade','pitches','upper','dorms','courts','track','canopy','schoolwall','lakeside']);
        const night=new Set(['gate','northgate']);
        for(const [i,id] of ids.entries()){
          $('campusButton').click();$(section).click();
          document.querySelector('[data-site="'+id+'"]').click();
          if(section==='indoors'){
            if($('roomWalk').getAttribute('aria-pressed')==='true')$('roomWalk').click();
            window.drawRoom();
          }else{
            ride.setTime(night.has(id)?2:sunset.has(id)?1:0);
            for(let n=0;n<30;n++)ride.tick(.05);
            avatar.visible=false;
            ride.render();
          }
          ctx.drawImage($('view'),i%5*w,Math.floor(i/5)*h,w,h);
          if(ride.R.getContext().getError())throw Error('WebGL error at '+id);
          if(section==='indoors')$('leaveRoom').click();
          else avatar.visible=true;
        }
        return canvas.toDataURL('image/webp',.82);
      },section);
      assert.deepEqual(errors,[]);
      assert.ok(sheet.startsWith('data:image/webp;base64,'));
      const body=Buffer.from(sheet.split(',')[1],'base64');
      writeFileSync(join(__dirname,'../tex/campus-'+section+'.webp'),body);
      console.log(section,body.length);
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
