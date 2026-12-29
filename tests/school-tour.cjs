// Run with RIDE_URL set to the served source or the published game.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const apple=!!process.env.WEBKIT;
const quality=process.env.QUALITY||'compact';
const output=process.env.SHOTS;
const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
url.searchParams.set('quality',quality);
const tag=apple?'webkit':quality;
(async()=>{
  const browser=await (apple?webkit:chromium).launch(apple?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({hasTouch:apple,viewport:apple?{width:390,height:844}:{width:1080,height:640}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error'&&/shader|WebGL|THREE/.test(m.text()))errors.push(m.text().slice(0,300))});
    if(apple)await p.addInitScript(()=>localStorage.setItem('ride-lang','zh'));
    p.setDefaultTimeout(90000);
    const open=async hash=>{
      url.hash=hash;
      await p.goto(url.href,{waitUntil:'domcontentloaded'});
      await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'));
      assert.deepEqual(errors,[]);
    };
    const frame=async()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    const snap=async name=>{
      if(output)await p.screenshot({path:output+'/tour-'+tag+'-'+name+'.jpg',quality:89});
    };
    const info=()=>p.evaluate(()=>{
      const {R}=ride;
      return {hash:location.hash,triangles:R.info.render.triangles,calls:R.info.render.calls,
        textures:R.info.memory.textures,geo:R.info.memory.geometries,error:R.getContext().getError(),
        view:document.querySelector('#viewNumber').textContent};
    });
    await open('#school/classroom/2');
    const dialog=p.locator('#schoolTour');
    assert.ok(await dialog.isVisible());
    assert.equal((await info()).view,'2 / 7');
    assert.equal(await p.locator('#schoolName').innerText(),apple?'祈福英语实验学校':'Clifford School');
    const rooms=await p.locator('#roomName option').evaluateAll(list=>list.map(t=>t.value));
    assert.ok(rooms.includes('library')&&rooms.includes('classroom')&&rooms.includes('hall'));
    const isolated=await p.evaluate(()=>{
      window.schoolRenderer=ride.R;
      return [ride.mode,performance.getEntriesByType('resource').filter(e=>/\/(world\.(json|js)|app\.js|models\/|tex\/)/.test(e.name)).map(e=>e.name)];
    });
    assert.deepEqual(isolated,['school',[]]);
    assert.ok(['stacks','lower','theatre','clinic','boarding','science','atrium','calligraphy','stage'].every(name=>rooms.includes(name)));
    // A rapid tour can exhaust WebKit's history write allowance.
    await p.evaluate(()=>{
      const original=history.replaceState;
      history.replaceState=function(){
        history.replaceState=original;
        throw new DOMException('Rate limited','SecurityError');
      };
    });
    await p.locator('#nextRoom').click();
    assert.equal((await info()).hash,'#school/lower');
    await p.keyboard.press('[');
    assert.equal((await info()).hash,'#school/classroom');
    await p.keyboard.press('[');
    assert.equal((await info()).hash,'#school/'+rooms.at(-1));
    await p.keyboard.press(']');
    assert.equal((await info()).hash,'#school/classroom');
    const first={};let views=0;
    for(let n=0;n<2;n++)for(const id of rooms){
      await p.selectOption('#roomName',id);
      await frame();
      const s=await info();
      assert.equal(s.hash,'#school/'+id);
      assert.equal(s.error,0);
      assert.ok(s.triangles>2500&&s.triangles<50100,JSON.stringify(s));
      assert.ok(s.calls<=22,s.calls);
      if(n){
        assert.ok(s.geo<=first[id].geo+2&&s.textures<=first[id].textures+2,JSON.stringify([s,first[id]]));
        continue;
      }
      first[id]=s;
      console.log(id,s.calls,'calls',s.triangles,'triangles');
      const count=Number(s.view.split('/')[1]);
      for(let j=1;j<=count;j++){
        const v=await info();
        assert.equal(v.view,j+' / '+count);
        assert.equal(v.error,0);
        assert.ok(await p.isVisible('#roomWalk'),[id,j].join());
        await snap(id+j);
        await p.locator('#nextRoomView').click();await frame();views++;
      }
      assert.equal((await info()).view,'1 / '+count);
    }
    await p.locator('#prevRoomView').click();
    await p.locator('#roomDrag').focus();
    await p.keyboard.press('w');
    assert.ok((await info()).view.startsWith('1 / '));
    const shot=async()=>p.screenshot({clip:{x:75,y:112,width:201,height:122}});
    const before=await shot();
    await p.mouse.move(202,345);await p.mouse.down();await p.mouse.move(70,375,{steps:5});await p.mouse.up();await frame();
    assert.ok(!before.equals(await shot()));
    await p.locator('#resetRoom').click();await frame();
    assert.ok(before.equals(await shot()));
    // The hall has a clear long aisle. Walk away from the photo, let go,
    // and verify that returning to the photo restores the exact frame.
    const motion=async key=>{
      await p.keyboard.down(key);
      await p.waitForTimeout(390);
      await p.keyboard.up(key);
      await frame();
    };
    await p.click('#roomWalk');await frame();
    assert.ok(await p.isVisible('#roomStick'));
    const walking=await shot();
    await motion('w');
    assert.ok(!walking.equals(await shot()));
    assert.equal((await info()).view,'1 / 6');
    await snap('walk');
    const stop=await shot();
    await p.waitForTimeout(120);assert.ok(stop.equals(await shot()));
    const stick=await p.locator('#roomStick').boundingBox();
    await p.mouse.move(stick.x+58,stick.y+59);await p.mouse.down();
    await p.mouse.move(stick.x+91,stick.y+58);await p.waitForTimeout(310);await p.mouse.up();
    await frame();assert.ok(!stop.equals(await shot()));
    await p.keyboard.press('f');await frame();
    assert.ok(!await p.isVisible('#roomStick'));
    assert.ok(before.equals(await shot()));
    if(apple){
      await p.setViewportSize({width:844,height:390});
      await p.waitForTimeout(320);await snap('landscape');
    }
    await p.evaluate(()=>{
      const observer=new MutationObserver(()=>{
        const back=document.querySelector('#load');
        if(!back)return;
        window.backScreen=back;
        observer.disconnect();
      });
      observer.observe(document.body,{childList:true});
    });
    await p.keyboard.press('Escape');
    await p.waitForFunction(()=>!document.querySelector('#schoolTour').open&&location.hash==='#courtyard');
    await p.waitForFunction(()=>window.ride&&ride.mode!=='school'&&!document.querySelector('#load'));
    assert.ok(await p.evaluate(()=>ride.R===window.schoolRenderer));
    assert.deepEqual(await p.evaluate(()=>Array.from(window.backScreen.querySelectorAll('[data-mode="map"],[data-mode="compact"]'),l=>l.hash)),['#courtyard','#courtyard']);
    await frame();await snap('return');
    assert.ok((await info()).calls>45);
    await p.click('#bPlaces');
    await p.click('#placeSchool');assert.ok(await dialog.isVisible());
    await p.click('#leaveRoom');
    assert.equal((await info()).hash,'#courtyard');
    assert.deepEqual(errors,[]);
    // A fresh document is required when the URL changes to another start.
    url.searchParams.set('start','schoolcourt');
    await open('#schoolcourt');
    await p.waitForFunction(()=>!document.querySelector('#rideSchool').hidden);
    await snap('ride');
    const bike=()=>p.evaluate(()=>[ride.bike.x,ride.bike.z,ride.bike.h]);
    await p.click('#rideSchool');
    const position=await bike();
    await p.keyboard.press('w');await frame();
    assert.deepEqual(await bike(),position);
    await p.click('#leaveRoom');await frame();
    assert.equal((await info()).hash,'#schoolcourt');
    await p.evaluate(()=>ride.hop(305,-91.2,Math.PI));
    await p.click('#rideSchool');
    assert.equal((await info()).hash,'#school/atrium');
    await p.click('#leaveRoom');await frame();
    assert.equal((await info()).error,0);
    assert.deepEqual(errors,[]);
    url.searchParams.set('quality','explore');
    url.hash='#explore/255/-156/3';
    await p.goto(url.href,{waitUntil:'domcontentloaded'});
    await p.waitForSelector('#load',{state:'detached'});
    await p.fill('#mapSearch',apple?'祈福英校校医室':'Clifford School Upper Elementary library');
    await p.keyboard.press('Enter');
    await p.waitForSelector('#mapPhoto');
    assert.ok((await p.locator('#mapPhoto').textContent()).includes(apple?'参观英校':'School tour'));
    await snap('map');
    await p.click('#mapPhoto');
    const target=apple?'#school/clinic':'#school/stacks';
    await p.waitForURL(u=>u.hash===target);
    await p.waitForFunction(()=>window.ride&&document.querySelector('#schoolTour')?.open&&!document.querySelector('#load'));
    assert.equal((await info()).hash,target);
    assert.deepEqual(errors,[]);
    console.log(tag,views,'views, two room cycles and ride return passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
