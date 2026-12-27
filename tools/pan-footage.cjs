// Render the in-game panorama and the nine matching photos. No source media
// is required. Use the real Play control and advance once per video frame.
const {chromium}=require('playwright');
const {mkdirSync,writeFileSync}=require('node:fs');
const {join}=require('node:path');
const assert=require('node:assert/strict');

async function capture(folder){
  if(!folder)throw Error('Supply an output directory for 253 frames and nine stills');
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
  // Starting in Photo views gives access to the entire sequence, including the turn.
  url.hash='lakeview';
  url.searchParams.set('quality',process.env.RIDE_QUALITY||'full');
  mkdirSync(folder,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const page=await browser.newPage({viewport:{width:720,height:1280},reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{
      if(m.type()==='error'&&/THREE|shader|WebGL|Ride startup/.test(m.text()))errors.push(m.text().slice(-320));
    });
    await page.addInitScript(()=>{
      const raf=window.requestAnimationFrame;
      window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn);
      let seed=66;
      Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    });
    await page.goto(url.href);
    await page.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:180000});
    async function save(name,seconds){
      const shot=await page.evaluate(seconds=>{
        if(seconds!==null)ride.tick(seconds,seconds);
        else for(let i=0;i<4;i++)ride.tick(.05);
        ride.render();
        const canvas=ride.R.domElement;
        if(canvas.width!==innerWidth||canvas.height!==innerHeight)throw Error('Unexpected drawing size');
        return {data:canvas.toDataURL('image/png'),t:document.getElementById('panTime').valueAsNumber};
      },seconds);
      assert.deepEqual(errors,[]);
      writeFileSync(join(folder,name+'.png'),Buffer.from(shot.data.split(',')[1],'base64'));
      return shot.t;
    }
    await page.selectOption('#gardenFacing','#pan18');
    await page.click('#panPlay');
    for(let i=0;i<253;i++){
      const t=await save(String(i).padStart(3,'0'),i?1/29:0);
      assert.ok(Math.abs(t-i/29)<.0051,'playback drift at frame '+i);
      if(i%29===0)console.log('Frame',i,'at',t,'s');
    }
    for(const [width,height,places] of [
      [720,1280,['portico','garden']],
      [1280,720,['terrace','no2']],
      [959,1280,['lakeview','hedgewalk','laundry','tortoise','brickwalk']]
    ]){
      await page.setViewportSize({width,height});
      await page.waitForFunction(()=>ride.cam.aspect===innerWidth/innerHeight);
      for(const key of places){
        await page.selectOption('#gardenFacing','#'+key);
        assert.equal(new URL(page.url()).hash,'#'+key);
        await save(key,null);
        console.log('Captured',key,width,height);
      }
    }
  }finally{
    await browser.close();
  }
}
capture(process.argv[2]).catch(e=>{console.error(e);process.exitCode=1});
