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
        await p.evaluate(()=>document.getElementById('bExplore').click());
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
    const coach=()=>p.evaluate(()=>!!ride.S.getObjectByName('Clifford school bus · 2019')?.visible);
    const fleet=()=>p.evaluate(()=>!!ride.S.getObjectByName('Clifford school buses · 2022')?.visible);
    const gable=new Map();
    for(const [id,x,z,video,t] of [
      ['grad2019',293.25,-301,'BV1w4411K7jb',203],
      ['rise2019',304.5,-295,'BV1w4411K7jb',86],
      ['plaza2019',304.5,-309,'BV1w4411K7jb',120],
      ['flag2018',243.05,-154.07,'BV1ft411Q7r5',3],
      ['palms2018',314,-160,'BV1ft411Q7r5',102],
      ['stool2018',297.3,-150.18,'BV1ft411Q7r5',106],
      ['play2018',302.955,-164.03,'BV1ft411Q7r5',109],
      ['north2019',276,-555,'BV1CJ41127ms',42],
      ['pitch2019',260,-529,'BV1CJ41127ms',70],
      ['buswest2023',231,-598.15,'BV19h4y1D7Ha',76],
      ['sideline2019',395.82,-339.31,'BV1w4411K7jb',235],
      ['skipping2019',300,-557,'BV1CJ41127ms',157],
      ['twin2019',335.14,-543.9,'BV1CJ41127ms',161],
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
      // Distance culling used to reactivate both versions of the north sign.
      const labels=await p.evaluate(()=>ride.S.children.filter(m=>m.isMesh&&m.scale.x===5.76&&
        m.position.z> -174&&m.position.z< -173).map(m=>m.material.uuid));
      assert.equal(labels.length,1,id);
      const historical=id.endsWith('2018');
      if(!gable.has(historical))gable.set(historical,labels[0]);
      assert.equal(labels[0],gable.get(historical),id);
      if(gable.size===2)assert.notEqual(gable.get(true),gable.get(false));
      assert.equal(await p.isVisible('#panControls'),id==='rise2019'||id==='plaza2019');
      if(id==='plaza2019'){
        assert.equal(await p.getAttribute('#panTime','max'),'16');
        for(const [sec,heading] of [[4,270],[8,180],[12,90],[16,0]]){
          await p.locator('#panTime').evaluate((el,t)=>{el.value=t;el.dispatchEvent(new Event('input'))},sec);
          const snap=await draw('square-'+heading);
          assert.deepEqual(snap.eye,photo.eye);
          const a=await p.evaluate(()=>{
            const v=ride.cam.getWorldDirection(ride.cam.position.clone());
            return Math.atan2(v.x,-v.z);
          });
          assert.ok(Math.cos(a-heading*Math.PI/180)>.9999);
        }
      }
      if(id==='rise2019'){
        assert.equal(await p.getAttribute('#panTime','max'),'6');
        await p.click('#panPlay');
        const start=await draw('ascent');
        assert.ok(start.eye[1]>photo.eye[1]+5);
        await p.click('#panPlay');
        const still=await draw('paused');
        assert.deepEqual(still.eye,start.eye);
        await p.locator('#panTime').press('End');
        const top=await draw('skyline');
        assert.ok(Math.abs(top.eye[1]-photo.eye[1]-22.92)<.01);
        assert.ok(Math.abs(top.eye[2]-z)<.01);
        await p.click('#panPlay');
        const again=await draw('replay');
        assert.deepEqual(again.eye,start.eye);
      }
      assert.equal(await fleet(),id==='buses2022');
      assert.equal(await coach(),id==='plaza2019');
      assert.ok(await p.isVisible('#filmSource'));
      assert.equal(await p.getAttribute('#filmSource','href'),'https://www.bilibili.com/video/'+video+'/?t='+t);
      const {x:left,width}=await p.locator('#gardenStop').boundingBox();
      assert.ok(left>=0&&left+width<=(apple?375:1080),id);
    }
    await p.selectOption('#gardenFacing','#upperschool');
    await draw('upper-current');
    assert.equal(await p.isVisible('#filmSource'),false);
    await p.selectOption('#gardenFacing','#plaza2019');
    await p.locator('#panTime').evaluate(el=>{el.value=4;el.dispatchEvent(new Event('input'))});
    await p.click('#gardenRide');
    const west=await draw('plaza-to-gate');
    assert.equal(west.mode,'ride');
    assert.equal(await coach(),true);
    assert.ok(Math.hypot(west.x-304.5,west.z+309)<.03);
    assert.ok(await p.evaluate(()=>Math.sin(ride.player.h)<-.999));
    await p.keyboard.press('v');
    await draw('aerial');
    await p.click('#bPlaces');
    await p.click('#photoViews');
    await p.selectOption('#gardenFacing','#buses2022');
    await p.click('#gardenRide');
    const stop=await draw('coaches');
    assert.equal(new URL(p.url()).hash,'#campus/coaches');
    assert.equal(await fleet(),true);
    assert.equal(await coach(),false);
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
    assert.equal(await fleet(),true);
    assert.equal(await coach(),false);
    assert.ok(Math.abs((await crossBay())-bumper)<.01);
    const {groundStart}=await import('../campus-grounds.js');
    const {landmarkViews}=await import('../photo-views.js');
    for(const id of ['pitch2019','north2019','skipping2019','twin2019','jump2019','sports2019',
      'rise2019','grad2019','flag2018','plaza2018','palms2018','stool2018','upperschool','lowerschool']){
      const hash='#'+id,start=landmarkViews[hash][2],b=groundStart(start);
      await p.keyboard.press('v');
      await draw('overhead-'+id);
      await p.click('#bPlaces');
      await p.click('#photoViews');
      await p.selectOption('#gardenFacing',hash);
      await p.click('#gardenRide');
      const a=await draw('walk-'+id);
      assert.equal(new URL(p.url()).hash,start);
      assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.01,id);
      if(b.z< -400)assert.ok(Math.abs(a.y-27.57)<.02,id);
      assert.ok(await p.evaluate(h=>Math.cos(ride.player.h-h)>.9999,b.h),id);
    }
    assert.deepEqual(errors,[]);
    console.log(apple?'WebKit':'Chromium','map search, twenty-two school and street views, film links, athletics deck, Gate 5 and bus yard transition passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
