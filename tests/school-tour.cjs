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
    const errors=[],requests=[];
    p.on('request',r=>{if(new URL(r.url()).hostname.endsWith('bilibili.com'))requests.push(r.url())});
    const {schoolRooms}=await import('../school-tour.js');
    const {roomFilms}=await import('../school-film-links.js');
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error'&&/shader|WebGL|THREE/.test(m.text()))errors.push(m.text().slice(0,300))});
    await p.addInitScript(zh=>{
      if(zh)localStorage.setItem('ride-lang','zh');
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
    },apple);
    p.setDefaultTimeout(90000);
    const ready=()=>p.waitForFunction(()=>window.ride&&!document.querySelector('#load'));
    const snap=async name=>{
      if(output)await p.screenshot({path:output+'/tour-'+tag+'-'+name+'.jpg',quality:89});
    };
    const info=async(count=2,draw=true)=>p.evaluate(([count,draw])=>{
      for(let i=0;i<count;i++)ride.tick(.05);
      if(draw)ride.render();
      const {R,cam,mode,interior}=ride,$=id=>document.getElementById(id);
      const link=$('shotSource'),box=link.getBoundingClientRect();
      return {pins:!$('pins').hidden,mode,interior,eye:cam.position.toArray(),direction:cam.getWorldDirection(cam.position.clone()).toArray(),
        hash:location.hash,fov:cam.fov,aspect:cam.aspect,zoom:cam.zoom,
        triangles:R.info.render.triangles,calls:R.info.render.calls,
        error:draw?R.getContext().getError():0,film:link.getAttribute('href'),
        reachable:document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)===link,
        view:$('roomShots').hidden?null:$('shotNumber').textContent,camera:!$('lens').hidden};
    },[count,draw]);
    // With hundreds of changes WebKit may suspend even fragment writes.
    // Check the camera immediately and give only the address bar time to catch up.
    const settledHash=async(s,expected)=>{
      if(s.hash===expected)return s;
      await p.waitForFunction(hash=>location.hash===hash,expected,{timeout:14000,polling:50});
      return {...s,hash:await p.evaluate(()=>location.hash)};
    };
    const near=(a,b,id)=>assert.ok(Math.abs(a-b)<1e-5,id+' '+a+' expected '+b);
    // The compact map rounds the ground elevation at the west wing.
    const cisFloor=quality==='full'?31.669166:31.67;
    let initialFloor;
    const check=(id,n,s)=>{
      const views=schoolRooms.find(r=>r[0]===id)[4];
      const [x,y,z,bearing,pitch,lens,portrait]=views[n-1],lower=id==='lower';
      const key=id+'/'+n,upper=id==='classroom',ca=id==='ca',dance=id==='dance',gym=id==='arena',weights=id==='fitness';
      const wing={stacks:[295.09,-203.8],robotics:[316,-203.2],computers:[286.03,-203.2]}[id],ink=id==='calligraphy';
      const clinic=id==='clinic',music=id==='music',library=id==='library';
      const court=id==='atrium',play=id==='gym',garden=id==='garden';
      const second=id==='secondary',lab=id==='lab',dining=id==='dining',science=id==='science';
      const concert=id==='stage'&&n<=6,alumni=id==='stage'&&n>6;
      // The west studios face east. The fifth lightwell preset stands
      // in the entrance lobby, outside the rotated courtyard's axes.
      const cis={maker:[284.6,-327.79,3.6,.957],art:[284.6,-327.79,7.2,.957],
        drama:[284.9,-327.36,10.8,.918],shelves:[282.49,-329.8,14.4,1]}[id];
      const well=id==='well',entry=well&&n===5;
      const south={theatre:[348.205,35.308,-155.39,1],boarding:[302.273623,34.243002,42.5,1],
        cafeteria:[350.72,34.251335,45,.8]}[id];
      assert.equal(s.error,0,key);
      assert.equal(s.mode,'ride');
      assert.equal(s.interior,lower?undefined:id,key);
      assert.equal(s.pins,false,key);
      assert.equal(s.camera,true,key);
      assert.equal(s.hash,'#school/'+key);
      assert.equal(s.view,n+' / '+views.length,key);
      const source=roomFilms[id]?.[n];
      assert.equal(s.film,source?'https://www.bilibili.com/video/'+source[0]+'/?t='+source[1]:null,key);
      assert.equal(s.reachable,!!source,key);
      near(s.eye[0],south?south[0]+x*south[3]:cis?cis[0]-x:well?304.5+(entry?x:z):
        court?305.2+x:play?307.2-x:garden?326.5+x:clinic?299.594+z:music?300.869-x:library?316.306+x:second?314.58-z:lab?320.39+z:dining?325.57-x:science?315.25+x:wing?wing[0]+z:ink?313.65+x:lower?309.11-z:upper?307.65+x:ca?306.75-x:dance?268.7-z:gym?309.2-z:concert?277.25+.85*z:alumni?344.4-z:weights?269.92+x:x,key);
      if(south)near(s.eye[1],south[1]+y,key);
      else if(cis||well)near(s.eye[1],cisFloor+(cis?cis[2]+y*cis[3]:y),key);
      else if(court||play)near(s.eye[1],33.603166+y,key);
      else if(clinic||music||library||garden)near(s.eye[1],initialFloor+y,key);
      else if(!lower)near(s.eye[1],upper||wing||ink?33.52+y:ca||second||lab||dining||science?36.645+y:id==='hall'?29.77650041644+10.2+y-34.4:concert?29.77650041644+.85*(y+.58):dance||gym||weights||alumni?29.77650041644+y:y,key);
      near(s.eye[2],south?south[2]+z:cis?cis[1]-z:well?(entry?-344.15+z:-347.21-.732*x):
        court?-83.4+z:play?-56.4-z:garden?-82.8+z:clinic?-111.36-x:music?-98.11-z:library?-112.61+z:second?-260.66+x:lab?-275.84-x:dining?-246.96-z:science?-277.16+z:wing?wing[1]-x:ink?-219.36+z:lower?-120.3+x:upper?-188.04+z:ca?-276-z:concert?-358.48-.85*x:dance||gym||alumni?-373.95+x:weights?-381.77+z:z,key);
      const factor=Math.min(1,Math.max(0,(.94-s.aspect)/.36));
      const h=(bearing+(lower||dance||gym||alumni||second?90:concert||wing||lab||clinic||well&&!entry?-90:music||play||cis?-180:ca||dining?180:0)+(portrait?.turn??0)*factor)*Math.PI/180,t=pitch*Math.PI/180;
      near(s.direction[0],Math.sin(h)*Math.cos(t),key);
      near(s.direction[1],Math.sin(t),key);
      near(s.direction[2],-Math.cos(h)*Math.cos(t),key);
      near(s.fov,Math.min(99,lens*(1+(portrait?.widen??0)*factor)/Math.min(1,Math.sqrt(s.aspect))),key);
      assert.equal(s.zoom,1,key);
    };
    // A numbered link is already in the live game, with a player at the
    // doorway. Adjusting a reference only moves the lens.
    url.hash='#school/ca/3';
    await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
    assert.deepEqual(errors,[]);
    const direct=await info();
    check('ca',3,direct);
    await snap('direct');
    await p.mouse.move(202,345);await p.mouse.down();
    await p.mouse.move(70,375,{steps:5});await p.mouse.up();
    await p.click('#lensIn');
    const aimed=await info();
    assert.notDeepEqual(aimed.direction,direct.direction);
    assert.deepEqual(aimed.eye,direct.eye);
    assert.ok(aimed.zoom>1);
    await p.keyboard.press('Home');
    check('ca',3,await info());
    const download=p.waitForEvent('download');
    await p.click('#shutter');
    assert.match((await download).suggestedFilename(),/\.png$/);
    // The history fallback must work even after rapid preset changes.
    await p.evaluate(()=>{
      window.schoolRenderer=ride.R;
      const original=history.replaceState;
      history.replaceState=function(){
        history.replaceState=original;
        throw new DOMException('Rate limited','SecurityError');
      };
    });
    await p.keyboard.press('[');
    check('ca',2,await info());
    await p.keyboard.press(']');
    check('ca',3,await info());
    await p.keyboard.press('Escape');
    const walk=await info();
    assert.equal(walk.camera,false);
    assert.equal(walk.hash,'#school/ca');
    assert.equal(walk.interior,'ca');
    assert.ok(await p.isVisible('#campusButton'));
    await snap('walk');
    await p.keyboard.press('p');
    const here=await info();
    assert.equal(here.view,apple?'当前视角':'Your view');
    assert.equal(here.film,null);
    assert.notDeepEqual(here.eye,direct.eye);
    await p.click('#shotPrev');
    check('ca',9,await info());
    await p.click('#shotNext');
    check('ca',1,await info());
    await p.keyboard.press('p');await info();
    await p.keyboard.press('p');
    assert.deepEqual((await info()).eye,here.eye);
    await p.click('#lensClose');
    await p.keyboard.down('s');
    assert.equal((await info(20)).interior,'high');
    await p.keyboard.up('s');
    await p.keyboard.press('p');
    assert.equal((await info()).view,null);
    await p.keyboard.press('p');
    await snap('lobby');
    // Open every registered room from the directory. Both elementary classrooms
    // CA and the open Recreation Center rooms share the outdoor scene and the campus coordinate frame.
    let total=0;
    for(const [id,,,,views] of schoolRooms){
      await p.keyboard.press('e');await p.click('#indoors');
      await p.click('[data-site="'+id+'"]');
      const initial=await info(4,false);
      if(id==='lower')initialFloor=await p.evaluate(()=>ride.player.y);
      assert.ok(!initial.camera,id);
      await p.keyboard.press('p');
      const eye=await info(1,false);
      assert.equal(eye.view,here.view,id);
      for(let j=1;j<=views.length;j++){
        await p.click('#shotNext');
        const s=await info(1,j===1||!!output);
        check(id,j,await settledHash(s,'#school/'+id+'/'+j));
        if(j===1&&id!=='lower'){
          assert.ok(s.triangles>2500&&s.triangles<50100,[id,s.triangles].join());
          assert.ok(s.calls<=22,[id,s.calls].join());
        }
        await snap(id+j);total++;
      }
      await p.keyboard.press('p');
      const closed=await info(1,false);
      assert.equal(closed.camera,false,id);
      assert.equal((await settledHash(closed,initial.hash)).hash,initial.hash,id);
      assert.deepEqual(errors,[]);
    }
    assert.ok(await p.evaluate(()=>window.schoolRenderer===ride.R));
    assert.deepEqual(requests,[]);
    // An unnumbered room from the map starts on foot, with its exit
    // compass and the same P control as an ordinary visit.
    url.searchParams.set('quality','explore');
    url.hash='#explore/255/-156/3';
    await p.goto(url.href,{waitUntil:'domcontentloaded'});
    await p.waitForSelector('#load',{state:'detached'});
    await p.fill('#mapSearch',apple?'祈福英语实验学校':'Clifford School');
    await p.keyboard.press('Enter');
    assert.equal(await p.isVisible('#mapPhoto'),false);
    assert.ok(await p.isEnabled('#rideHere'));
    await p.fill('#mapSearch',apple?'祈福英校校医室':'Clifford School Upper Elementary library');
    await p.keyboard.press('Enter');
    await p.waitForSelector('#mapPhoto');
    await snap('map');
    await p.click('#mapPhoto');
    const id=apple?'clinic':'stacks';
    await p.waitForURL(u=>u.hash==='#school/'+id);
    await ready();
    const arrival=await info(8);
    assert.equal(arrival.mode,'ride');
    assert.equal(arrival.interior,id);
    assert.equal(arrival.camera,false);
    assert.ok(await p.isVisible('#campusButton'));
    await p.keyboard.press('p');
    await p.click('#shotNext');
    check(id,1,await info());
    if(id==='stacks'){
      await p.click('#lensClose');
      const back=await p.evaluate(()=>{
        const {key,player,tick}=ride;
        key.s=1;
        for(let i=0;i<25&&ride.interior==='stacks';i++)tick(.05);
        if(ride.interior!=='upper')return false;
        for(let i=0;i<47&&player.z< -194.99;i++)tick(.05);
        key.s=0;
        player.h=Math.PI/2;
        key.w=1;
        for(let i=0;i<112&&player.x<307.59;i++)tick(.05);
        player.h=Math.PI;
        for(let i=0;i<118&&player.z< -185;i++)tick(.05);
        key.w=0;
        return !ride.interior&&player.z>=-185;
      });
      assert.ok(back,'library to lawn');
      await settledHash(await info(),'#campus/upper');
    }
    assert.deepEqual(errors,[]);
    console.log(tag,total,'camera presets, walking return and map shortcut passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
