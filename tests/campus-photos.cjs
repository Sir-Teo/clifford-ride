// School photographs in the map and 3D gallery. Both entry points must
// preserve the walking bookmark, especially above the garage.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const {mkdirSync}=require('node:fs');
const apple=!!process.env.WEBKIT,shots=process.env.SHOTS;
(async()=>{
  const browser=await (apple?webkit:chromium).launch(apple?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:apple?{width:375,height:812}:{width:1080,height:782},
      hasTouch:apple,reducedMotion:'reduce'});
    const errors=[];
    p.setDefaultTimeout(90000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error'&&/shader|WebGL|THREE/.test(m.text()))errors.push(m.text().slice(0,190))});
    await p.addInitScript(()=>{
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
    });
    const draw=async id=>{
      await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'));
      const info=await p.evaluate(()=>{
        for(let i=0;i<28;i++)ride.tick(.05);
        ride.render();
        const {R,mode,cam,player}=ride;
        return {mode,eye:cam.position.toArray(),x:player.x,y:player.y,z:player.z,error:R.getContext().getError()};
      });
      assert.equal(info.error,0);
      if(shots){
        mkdirSync(shots,{recursive:true});
        await p.screenshot({path:shots+'/'+(apple?'phone':'desk')+'-'+id+'.jpg',quality:94});
      }
      return info;
    };
    const base=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
    base.searchParams.set('quality','explore');
    for(const [id,ground,u,v,x,z] of [
      ['southbend','field',304.4,-503.5,305.5,-515],['gatefivefront','wicket',248.3,-306.5,248.46,-303.23]
    ]){
      await p.goto(base.href,{waitUntil:'domcontentloaded'});
      await p.fill('#mapSearch','#'+id);
      await p.keyboard.press('Enter');
      await p.click('#mapPhoto');
      const photo=await draw(id);
      assert.equal(await p.inputValue('#gardenFacing'),'#'+id);
      assert.equal(photo.mode,'air');
      assert.ok(Math.hypot(photo.eye[0]-u,photo.eye[2]-v)<.01);
      if(ground==='field')assert.ok(Math.abs(photo.eye[1]-49.65)<.01);
      if(ground==='wicket'){
        await p.click('#bExplore');
        await p.waitForSelector('#mapPhoto');
        await p.click('#rideHere');
      }else await p.click('#gardenRide');
      const walk=await draw(ground);
      assert.equal(walk.mode,'ride');
      assert.equal(new URL(p.url()).hash,'#campus/'+ground);
      assert.ok(Math.hypot(walk.x-x,walk.z-z)<.04);
      if(ground==='field')assert.ok(Math.abs(walk.y-27.57)<.02);
    }
    // Select the films without a reload. The dated signs and fleet
    // must be scoped to their own view, including after stepping down.
    await p.goto(base.href,{waitUntil:'domcontentloaded'});
    await p.fill('#mapSearch','#grad2019');
    await p.keyboard.press('Enter');
    await p.click('#mapPhoto');
    const fleet=()=>p.evaluate(()=>!!ride.S.getObjectByName('Clifford school buses · 2022')?.visible);
    for(const [id,x,z,video,t] of [
      ['grad2019',312,-319,'BV1w4411K7jb',203],
      ['flag2018',245.75,-153.38,'BV1ft411Q7r5',3],
      ['palms2018',314,-160,'BV1ft411Q7r5',102],
      ['stool2018',297.3,-150.18,'BV1ft411Q7r5',106],
      ['play2018',302.955,-164.03,'BV1ft411Q7r5',109],
      ['north2019',276,-555,'BV1CJ41127ms',42],
      ['pitch2019',260,-529,'BV1CJ41127ms',70],
      ['buswest2023',231,-598.15,'BV19h4y1D7Ha',76],
      ['sideline2019',387,-339.35,'BV1w4411K7jb',235],
      ['sports2019',309,-501,'BV1CJ41127ms',218],
      ['tents2019',358.53,-475.8,'BV1CJ41127ms',302],
      ['roof2018',300.7,-168.66,'BV1ft411Q7r5',99],
      ['jump2019',354.86,-532.75,'BV1CJ41127ms',335],
      ['buses2022',238,-315,'BV1nP4y1F7Xw',145],
      ['busone2023',242.1,-589.3,'BV19h4y1D7Ha',374],
      ['plaza2018',302.85,-158.5,'BV1ft411Q7r5',97]
    ]){
      if(id!=='grad2019')await p.selectOption('#gardenFacing','#'+id);
      const photo=await draw(id);
      assert.ok(Math.hypot(photo.eye[0]-x,photo.eye[2]-z)<.01,id);
      assert.equal(await fleet(),id==='buses2022');
      assert.ok(await p.isVisible('#filmSource'));
      assert.equal(await p.getAttribute('#filmSource','href'),'https://www.bilibili.com/video/'+video+'/?t='+t);
      const {x:left,width}=await p.locator('#gardenStop').boundingBox();
      assert.ok(left>=0&&left+width<=(apple?375:1080),id);
    }
    await p.selectOption('#gardenFacing','#upperschool');
    await draw('upper-current');
    assert.equal(await p.isVisible('#filmSource'),false);
    await p.selectOption('#gardenFacing','#buses2022');
    await p.click('#gardenRide');
    const stop=await draw('coaches');
    assert.equal(new URL(p.url()).hash,'#campus/coaches');
    assert.equal(await fleet(),true);
    assert.ok(Math.abs(stop.y-33.183)<.02);
    const crossBay=()=>p.evaluate(()=>{
      Object.assign(ride.player,{x:269.43,z:-278,h:Math.PI});
      ride.key.w=1;
      for(let i=0;i<64;i++)ride.tick(.05);
      ride.key.w=0;
      return ride.player.z;
    });
    const bumper=await crossBay();
    assert.ok(bumper< -273.3&&bumper> -273.4,bumper);
    await p.click('#campusButton');
    await p.click('[data-site="west"]');
    await draw('west-current');
    assert.equal(await fleet(),false);
    assert.ok(await crossBay()> -272);
    assert.deepEqual(errors,[]);
    console.log(apple?'WebKit':'Chromium','map search, eighteen school and street views, film links, athletics deck, Gate 5 and bus yard transition passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
