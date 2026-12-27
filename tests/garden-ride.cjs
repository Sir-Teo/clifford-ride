// CHROMIUM_PATH=/usr/bin/chromium node tests/garden-ride.cjs
// Use the same held game clock as planner.cjs. The gate look only runs
// with ordinary motion, so keep the OS preference at no-preference.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');

async function run(browser,label){
  const button=label==='#garden';
  const page=await browser.newPage({
    viewport:button?{width:390,height:844}:{width:1280,height:800},
    isMobile:button,hasTouch:button,reducedMotion:'no-preference'
  });
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(300000);
  await page.addInitScript(()=>{
    const gl=WebGL2RenderingContext.prototype;
    for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
      gl[name]=()=>{};
    }
    const raf=window.requestAnimationFrame;
    window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn);
    let seed=66;
    Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  });
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
  url.hash=label;
  console.log('Opening',url.href);
  await page.goto(url.href);
  await page.waitForFunction(()=>!document.getElementById('load')||
    document.getElementById('load').classList.contains('failed'));
  assert.equal(await page.locator('#load').count(),0,errors.join('\n')||'Boot failed');
  const school=label==='#yuzheng'||label==='#yuzhengride';
  if(school||label==='#kangyi'||label==='#kangyifront'){
    const streetHash=school?'#yuzheng':'#kangyifront',air=school?'#yuzhengair':'#kangyiroofs';
    if(label===streetHash){
      const facing=page.locator('#gardenFacing');
      assert.equal(await facing.inputValue(),streetHash);
      assert.ok(await facing.isVisible());
      await facing.selectOption(air);
      const pose=await page.evaluate(()=>{
        ride.tick(.05);
        return {hash:location.hash,altitude:ride.cam.position.y,fov:ride.cam.fov};
      });
      assert.equal(pose.hash,air);
      assert.ok(pose.altitude>48&&pose.fov<60);
      await page.locator('#gardenRide').click();
      await page.evaluate(()=>ride.tick(.05));
      assert.equal(new URL(page.url()).hash,school?'#yuzhengride':'#kangyi');
    }
    const report=await page.evaluate(async school=>{
      const {kangyiStreet,kangyiSpeed}=await import('./kangyi-ride.js');
      const street=school?(await import('./yuzheng-ride.js')).yuzhengDrive:kangyiStreet;
      const W=await import('./world.js'),road=W.roads[street.road],{tick,bike,look}=ride;
      const state=()=>document.getElementById('journey').dataset.state;
      let speed=0,error=0,turn=0,up=0,duration=0,jerk=0;
      while(state()==='riding'&&duration<(school?108:85)){
        const last=look.x;
        tick(.05);
        duration+=.05;
        speed=Math.max(speed,bike.v);
        error=Math.max(error,bike.on.e);
        turn=Math.min(turn,look.x);
        up=Math.max(up,look.y);
        jerk=Math.max(jerk,Math.abs(last-look.x));
      }
      const [x,z]=W.at(road,road.len-street.trim);
      return {speed,error,turn,up,duration,jerk,limit:school?street.speed:kangyiSpeed,state:state(),stop:bike.v===0,
        road:road.n,gap:Math.hypot(bike.x-x,bike.z-z)};
    },school);
    console.log(label,report);
    assert.equal(report.road,school?'':'康怡三街');
    assert.equal(report.state,'arrived');
    assert.ok(report.stop&&report.duration>65&&report.gap<1.8);
    assert.ok(report.error<.4&&report.speed<=report.limit);
    assert.ok(report.turn<-.92&&report.up>(school?.35:.52)&&report.jerk<.025);
    assert.deepEqual(errors,[]);
    await page.close();
    return;
  }
  if(['#shanquan','#hujing','#cqu','#bqu','#aqu','#equ','#yihu','#tianhu','#breeze','#yuxian','#huoli','#mingdu','#station','#yuxiu','#estates','#culture','#mingwang','#club','#wonderland','#fuyi','#terminal','#busyard','#office','#academy','#xueyuan','#hospital','#hujing1','#yard','#xiaofeng','#lakeside','#crescent'].includes(label)){
    const report=await page.evaluate(async label=>{
      const W=await import('./world.js'),{mapFootprints}=await import('./ride-charts.js');
      const {seg}=await import('./navigation.js');
      const [name,maxSeconds]={
        '#shanquan':['shan',360], '#hujing':['hujing',360], '#cqu':['cqu',470],
        '#bqu':['bqu',470], '#aqu':['aqu',510], '#equ':['equ',570],
        '#yihu':['yihu',350], '#tianhu':['tianhu',410], '#breeze':['breeze',565], '#yuxian':['yuxian',255], '#huoli':['huoli',265], '#mingdu':['mingdu',170], '#station':['station',90], '#yuxiu':['yuxiu',200], '#estates':['estates',190], '#culture':['culture',75], '#mingwang':['mingwang',185], '#club':['club',95], '#wonderland':['wonderland',155], '#fuyi':['fuyi',180], '#terminal':['terminal',80], '#busyard':['yard',145], '#office':['office',120], '#academy':['academy',270], '#xueyuan':['xueyuan',150],'#hospital':['hospital',140], '#hujing1':['lakeStreet',110], '#yard':['vehicleYard',45], '#xiaofeng':['xiaofeng',118], '#lakeside':['lakeside',145], '#crescent':['crescent',92]
      }[label];
      const district=name==='terminal'?await import('./transport-ride.js'):name==='yard'?await import('./oldyard-ride.js'):['hospital','lakeStreet','vehicleYard'].includes(name)?await import('./hospital-ride.js'):['yihu','tianhu'].includes(name)?await import('./shore-ride.js'):await import('./'+name+'-ride.js');
      const trip=district[name+'Trip'](W.roads),limit=district[name+'Speed'];
      const polys=new Set(mapFootprints(W));
      const mapped=name==='yard'&&W.D.oldYard?Number(!!W.mats.yardLamp)+Number(!!W.mats.yardGlass):W.tops.filter(t=>(name==='hospital'?t.st===8&&['二号楼','一号楼'].includes(t.name):name==='station'?(t.fireStation||t.serviceHall):t[({mingwang:'crown',club:'waterClub',wonderland:'mall',xueyuan:'gardenVilla',tianhu:'atrium',estates:'estatesSchool',culture:'cultureClub'})[name]??name])&&polys.has(t.p)).length;
      const {bike,look,tick}=ride,roads=new Set();
      const state=()=>document.getElementById('journey').dataset.state;
      let time=0,speed=0,gap=0,left=0,right=0;
      while(time<maxSeconds&&state()==='riding'){
        tick(.05);time+=.05;
        speed=Math.max(speed,bike.v);
        // At a crossing the nearest road can briefly be the cross street.
        // Check the actual corridor and record all traversed roads.
        if(['cqu','bqu','aqu','equ','yihu','tianhu','breeze','yuxian','huoli','mingdu','station','yuxiu','estates','culture','mingwang','club','wonderland','fuyi','yard','office','academy','xueyuan','hospital','lakeStreet','vehicleYard','xiaofeng','lakeside','crescent'].includes(name)){
          const offsets=trip.segments.map(s=>seg(bike.x,bike.z,s.a,s.b)[0]-s.r.w/2);
          gap=Math.max(gap,Math.min(...offsets));
          // An avenue can cross this road long before the route joins it.
          if(trip.segments.some((s,i)=>s.r===bike.on.r&&offsets[i]<=0))roads.add(bike.on.r.i);
        }else{
          gap=Math.max(gap,bike.on.e);
          roads.add(W.roads.indexOf(bike.on.r));
        }
        if(name!=='shan'||Math.abs(bike.z-168)<10)right=Math.min(right,look.x);
        left=Math.max(left,look.x);
      }
      const end=trip.point(trip.length);
      // Tianhu finishes on a 7.6 m one-way bend. The rider aims 24% of
      // the carriageway width to the right of the mapped centreline.
      const last=trip.segments.at(-1);
      const side=last.r.w*(last.r.one?.24:.2);
      const laneError=Math.hypot(bike.x-end[0]-Math.cos(last.heading)*side,
                                 bike.z-end[1]-Math.sin(last.heading)*side);
      const along=(bike.x-end[0])*Math.sin(last.heading)-(bike.z-end[1])*Math.cos(last.heading);
      const lateral=(bike.x-end[0])*Math.cos(last.heading)+(bike.z-end[1])*Math.sin(last.heading);
      return {time,speed,gap,left,right,mapped,limit,metres:trip.length,laneError,along,lateral,
        roads:[...roads],error:Math.hypot(bike.x-end[0],bike.z-end[1]),
        stopped:bike.v===0,state:state(),x:bike.x,z:bike.z};
    },label);
    console.log(label,report);
    assert.equal(report.state,'arrived');
    const [count,roads]={
      '#yihu':[7,[19]],'#tianhu':[1,[241,240]],'#breeze':[14,[20,14]],'#yuxian':[13,[707,705]],
      '#huoli':[12,[332,570,568,569]],'#mingdu':[11,[20]],'#station':[2,[647]],'#yuxiu':[2,[14,20]],
      '#estates':[11,[243,20]],'#culture':[2,[174]],'#mingwang':[5,[437,568]],'#club':[1,[614]],'#wonderland':[1,[568]],'#fuyi':[2,[649]],'#terminal':[1,[724]],'#busyard':[2,[538]],'#office':[1,[333]],'#academy':[10,[192,409]],'#xueyuan':[136,[192]],'#hospital':[2,[613]],'#hujing1':[2,[647]],'#yard':[2,[332]],'#xiaofeng':[5,[20]],'#lakeside':[1,[19]],'#crescent':[3,[20]],
      '#equ':[68,[679,681,675,682,651,192,678]],
      '#aqu':[1035,[251,48,703,698,259]],'#bqu':[738,[251,698,261]],
      '#cqu':[590,[261,230,686]],'#hujing':[366,[667,622,650]],'#shanquan':[44,[22,15,12,13]]
    }[label];
    assert.equal(report.mapped,count);
    assert.deepEqual(report.roads,roads);
    assert.ok(report.stopped);
    if(label==='#mingdu'){
      // The last two parked cars on the southern kerb are 2.7 m from
      // the centreline. The rider must hold the right lane and pass inside them.
      assert.ok(Math.abs(report.along)<1.05);
      assert.ok(report.lateral>.4&&report.lateral<1.2);
    }else if(['#tianhu','#breeze','#yuxian','#huoli','#station','#yuxiu','#estates','#culture','#mingwang','#club','#wonderland','#fuyi','#terminal','#busyard','#office','#academy','#xueyuan','#hospital','#hujing1','#yard','#xiaofeng','#lakeside','#crescent'].includes(label))assert.ok(report.laneError<1.1);
    else assert.ok(report.error<1.8);
    assert.ok(report.speed<=report.limit&&report.gap<.4);
    if(label==='#bqu')assert.equal(report.limit,2.12);
    if(label==='#equ')assert.equal(report.limit,2.04);
    if(label==='#aqu')assert.equal(report.limit,2.08);
    if(label==='#yuxian')assert.equal(report.limit,2.06);
    if(label==='#huoli')assert.equal(report.limit,2.07);
    if(label==='#breeze')assert.equal(report.limit,2.12);
    if(label==='#mingwang'){
      assert.equal(report.limit,2.04);
      assert.ok(report.metres>261&&report.metres<262);
      assert.ok(report.right< -1.35&&report.left===0);
    }else if(label==='#club'){
      assert.equal(report.limit,2.15);
      assert.equal(report.metres,140);
      assert.ok(report.left>1.9&&report.right===0);
    }else if(label==='#fuyi'){
      assert.equal(report.metres,278);
      assert.equal(report.limit,2.09);
      assert.ok(report.right< -1.37&&report.left===0);
    }else if(label==='#wonderland'){
      assert.ok(report.right< -1.18&&report.left===0);
    }else if(label==='#terminal'){
      assert.equal(report.limit,1.86);
      assert.equal(report.metres,69);
      assert.ok(report.left>1.48&&report.right===0);
    }else if(label==='#busyard'){
      assert.equal(report.limit,1.89);
      assert.equal(report.metres,168);
      assert.ok(report.right< -1.30&&report.left===0);
    }else if(label==='#office'){
      assert.equal(report.limit,1.79);
      assert.ok(report.right< -1.32&&report.left===0);
    }else if(label==='#academy'){
      assert.equal(report.limit,2.02);
      assert.ok(report.left>1.4&&report.right===0);
    }else if(label==='#xueyuan'){
      assert.equal(report.limit,2.03);
      assert.ok(report.right< -1.23&&report.left>1.41);
    }else if(label==='#hospital'||label==='#hujing1'||label==='#yard'){
      assert.ok(report.right< -1.30);
    }else if(label==='#xiaofeng'){
      assert.equal(report.limit,1.95);
      assert.ok(report.right< -1.45);
    }else if(label==='#lakeside'){
      assert.equal(report.limit,1.94);
      assert.ok(report.left>.74&&report.right< -1.43);
    }else if(label==='#crescent'){
      assert.equal(report.limit,2.02);
      assert.ok(report.right< -1.34);
    }else if(label==='#culture'){
      assert.equal(report.limit,1.97);
      assert.ok(report.left===0&&report.right< -1.48);
    }else if(label==='#yuxiu'||label==='#estates'){
      assert.equal(report.limit,2.04);
      assert.ok(report.left>.65&&report.right< -1.48);
    }else if(label==='#station'){
      assert.equal(report.limit,1.98);
      assert.ok(report.right< -1.48&&report.left===0);
    }else if(label==='#mingdu'){
      assert.equal(report.limit,2.04);
      assert.ok(report.left>1.48&&report.right<=0);
    }else if(label==='#tianhu'){
      assert.equal(report.limit,2.17);
      assert.ok(report.left>1&&report.right<=0);
    }else assert.ok(report.right<(label==='#shanquan'?-1:-.6)&&report.left>.6);
    assert.deepEqual(errors,[]);
    await page.close();
    return;
  }
  if(label==='#yueming'||label==='#haiqing'||label==='#kornville'){
    const north=label==='#haiqing',hill=label==='#yueming';
    const report=await page.evaluate(async ({north,hill})=>{
      const {yueTour,yueTourEnd}=await import('./yue-roads.js');
      const {yueSpeed}=await import('./yue-site.js');
      const {kornvilleDrive,kornvilleSpeed}=await import('./kangyi-site.js');
      const {haiqingDrive,haiqingSpeed}=await import('./haiqing-site.js');
      const W=await import('./world.js'),{mapFootprints}=await import('./ride-charts.js');
      const mapped=new Set(mapFootprints(W)),homes=W.tops.filter(t=>(hill?t.yue:north?t.haiqing:t.kangyi)&&mapped.has(t.p));
      const r=W.roads[hill?W.D.yue.start+yueTour:north?haiqingDrive:W.D.kangyi.start+kornvilleDrive],end=W.at(r,r.len-(hill?yueTourEnd:6));
      const {bike,look,tick}=ride;
      const state=()=>document.getElementById('journey').dataset.state;
      const start=bike.z;
      let time=0,left=0,right=0,speed=0,gap=0;
      while(time<260&&state()==='riding'){
        tick(.05);time+=.05;
        left=Math.max(left,look.x);
        right=Math.min(right,look.x);
        gap=Math.max(gap,bike.on.e);
        speed=Math.max(speed,bike.v);
      }
      // Cruise follows the right-hand side at 20% of road width.
      // Arrival uses distance along the road, independently of that offset.
      const dx=bike.x-end[0],dz=bike.z-end[1];
      const along=dx*end[2]+dz*end[3],lateral=dz*end[2]-dx*end[3];
      return {start,end:bike.z,along,lateral,width:r.w,speed,time,
        left,right,gap,state:state(),stopped:bike.v===0,homes:homes.length,limit:hill?yueSpeed:north?haiqingSpeed:kornvilleSpeed,pan:look.x};
    },{north,hill});
    console.log(label,report);
    assert.equal(report.state,'arrived');
    assert.equal(report.homes,hill?52:north?74:222);
    assert.ok(report.stopped&&Math.abs(report.along)<=1);
    assert.ok(Math.abs(report.lateral)<report.width/2-.6);
    assert.ok(hill?report.end-report.start>65:north?report.start-report.end>145:report.end-report.start>330);
    assert.ok(report.speed<=report.limit&&report.gap<.4);
    assert.ok(report.left>.17&&report.right<-.5);
    if(north)assert.ok(Math.abs(report.pan-.13)<.05);
    assert.deepEqual(errors,[]);
    await page.close();
    return;
  }
  if(label==='#haojing'){
    const report=await page.evaluate(async()=>{
      const {hupanPass,laneX}=await import('./hupan-site.js');
      const W=await import('./world.js');
      const {mapFootprints}=await import('./ride-charts.js');
      const mapped=new Set(mapFootprints(W));
      const homes=W.tops.filter(t=>t.hupan&&mapped.has(t.p));
      const {bike,look,tick}=ride;
      const state=()=>document.getElementById('journey').dataset.state;
      let left=0,right=0,drift=0,speed=0,time=0;
      const roads=new Set();
      const start=bike.z;
      while(time<230&&state()==='riding'){
        tick(.05);time+=.05;
        left=Math.max(left,look.x);
        right=Math.min(right,look.x);
        speed=Math.max(speed,bike.v);
        drift=Math.max(drift,Math.abs(bike.x-laneX(bike.z)));
        roads.add(bike.on?.r?.n);
      }
      return {start,end:bike.z,left,right,drift,speed,time,state:state(),roads:[...roads],
        stopped:bike.v===0,homes:homes.length,hupanPass};
    });
    console.log(label,report);
    const {hupanPass}=report;
    assert.equal(report.homes,78);
    assert.deepEqual(report.roads,['豪景西路']);
    assert.equal(report.state,'arrived');
    assert.ok(report.stopped&&Math.abs(report.end-hupanPass.end)<1.1);
    assert.ok(report.left>.5&&report.right<-.55);
    assert.ok(Math.abs(report.start-hupanPass.start)<.3);
    assert.ok(report.speed<=hupanPass.speed&&report.drift<2.1);
    assert.deepEqual(errors,[]);
    await page.close();
    return;
  }
  if(label==='#ride9'){
    const result=await page.evaluate(async()=>{
      const {ninthPass}=await import('./garden-rows.js');
      const {bike,look,tick}=ride;
      const state=()=>document.getElementById('journey').dataset.state;
      const start=bike.x;
      let left=0,right=0,maxSpeed=0,maxDrift=0,elapsed=0;
      const roads=new Set();
      while(elapsed<40&&state()==='riding'){
        tick(.05);
        left=Math.max(look.x,left);
        right=Math.min(look.x,right);
        maxSpeed=Math.max(maxSpeed,bike.v);
        maxDrift=Math.max(maxDrift,Math.abs(bike.z-ninthPass.z));
        roads.add(bike.on?.r?.n);
        elapsed+=.05;
      }
      return {start,end:bike.x,speed:bike.v,roads:[...roads],elapsed,left,right,maxSpeed,
        maxDrift,state:state(),notice:document.getElementById('tourNotice').textContent};
    });
    console.log(label,result);
    assert.deepEqual(errors,[]);
    assert.deepEqual(result.roads,['绿怡花园九街']);
    assert.equal(result.state,'arrived');
    assert.ok(result.elapsed>=12&&result.elapsed<40);
    assert.ok(result.left>.42&&result.right<-.55);
    assert.ok(result.maxDrift<2&&result.maxSpeed<2.61);
    assert.ok(Math.abs(result.start-152.1)<.4&&Math.abs(result.end-182.58)<1.1);
    assert.equal(result.speed,0);
    assert.match(result.notice,/Arrived · Lüyi Garden, 9th Street/);
    await page.close();
    return;
  }
  const buttonEl=page.locator('#gardenRide');
  if(button){
    assert.equal(await page.evaluate(()=>ride.mode),'air');
    assert(await buttonEl.isVisible(),'ride button missing');
    // Changing viewpoint should snap within one tick. It must leave the
    // guided start usable after going through the uphill and downhill views.
    for(const hash of ['#street18','#canopies','#portico','#terrace','#garden','#no2']){
      await page.selectOption('#gardenFacing',hash);
      const shot=await page.evaluate(async hash=>{
        const {gardenView,gardenLook,gardenFov}=await import('./garden-lane.js');
        const {cam,tick}=ride;
        tick(1/60);
        const v=gardenLook(hash)??gardenView;
        const {x,z,yaw,p,d}=v;
        const error=Math.hypot(cam.position.x-x-Math.sin(yaw)*Math.cos(p)*d,
          cam.position.z-z-Math.cos(yaw)*Math.cos(p)*d);
        const r=document.querySelector('#gardenStop').getBoundingClientRect();
        return {hash:location.hash,inside:r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,
          error,zoom:hash==='#no2'?cam.fov>=73&&cam.fov<=76:cam.fov===(v.fov??gardenFov)};
      },hash);
      assert.equal(shot.hash,hash);
      assert.ok(shot.inside&&shot.zoom&&shot.error<.01,JSON.stringify(shot));
      if(hash==='#terrace'||hash==='#street18'){
        const before=await page.evaluate(()=>({p:ride.cam.position.toArray(),yaw:ride.lk.yaw}));
        await page.mouse.move(190,260);
        await page.mouse.wheel(0,-120);
        await page.mouse.down();
        await page.mouse.move(132,298,{steps:4});
        await page.mouse.up();
        const after=await page.evaluate(()=>{
          for(let i=0;i<12;i++)ride.tick(.05);
          return {p:ride.cam.position.toArray(),zoom:ride.cam.zoom,yaw:ride.lk.yaw};
        });
        assert.deepEqual(after.p,before.p,'looking around must keep the same eye position');
        assert.ok(after.zoom>1.1&&Math.abs(after.yaw-before.yaw)>.04,JSON.stringify(after));
      }
    }
    await buttonEl.tap();
  }
  const report=await page.evaluate(async()=>{
    const {COURT,gardenDriveway}=await import('./garden-lane.js');
    const {list}=ride.finds;
    if(list.length!==483||new Set(list.map(l=>l.id)).size!==list.length)
      throw Error('Missing or duplicate finds');
    for(const l of list)if(l.t===0&&gardenDriveway(l.x,l.z))
      throw Error('Street prop on driveway: '+l.id);
    const W=await import('./world.js');
    const {bike,cam,tick}=window.ride;
    const gate=cam.position.clone().set(COURT.x,W.ground(COURT.x,COURT.z)+1.3,COURT.z);
    const direction=cam.position.clone();
    const state=()=>document.getElementById('journey').dataset.state;
    function pose(){
      cam.getWorldDirection(direction);
      const screen=gate.clone().project(cam);
      const target=Math.atan2(COURT.x-cam.position.x,cam.position.z-COURT.z);
      const heading=Math.atan2(direction.x,-direction.z);
      const degrees=a=>+(a*180/Math.PI).toFixed(2);
      return {x:+bike.x.toFixed(3),z:+bike.z.toFixed(3),speed:+bike.v.toFixed(3),
        road:bike.on?.r?.n,heading:degrees(bike.h),look:degrees(heading),
        gate:degrees(target),error:degrees(Math.acos(Math.cos(heading-target))),
        screen:[+screen.x.toFixed(3),+screen.y.toFixed(3),+screen.z.toFixed(3)],
        cruise:document.getElementById('bCruise').getAttribute('aria-pressed'),
        mode:ride.mode,fly:ride.fly,state:state(),guide:document.getElementById('bCruise').textContent};
    }
    tick(.05);tick(.05);
    const start=pose();
    let frames=0,mid=null,opposite=null,drift=0,maxStep=0;
    for(;frames<900&&state()==='riding';frames++){
      const x=bike.x,z=bike.z;
      tick(.05);
      drift=Math.max(drift,Math.abs(bike.z-start.z));
      maxStep=Math.max(maxStep,Math.hypot(bike.x-x,bike.z-z));
      if(!opposite&&bike.x>169)opposite=pose();
      if(!mid&&bike.x>180)mid=pose();
    }
    const end=pose();
    for(let i=0;i<40;i++)tick(.05);
    return {start,opposite,mid,end,parked:pose(),frames,drift,maxStep,
      notice:document.getElementById('tourNotice').textContent};
  });
  console.log(label,report);
  assert.deepEqual(errors,[]);
  assert(!(await page.locator('#gardenStop').isVisible()));
  const {start,opposite,mid,end,parked,frames,drift,maxStep,notice}=report;
  assert(mid,'route never reached the middle of the street');
  for(const sample of [start,mid,end,parked]){
    assert.equal(sample.mode,'ride');
    assert.equal(sample.fly,false);
    assert.equal(sample.road,'绿怡花园十八街');
    assert(Math.abs(sample.z+520.7)<2,'bike left 18th Street');
    assert(Math.abs(sample.heading-90)<15,'bike turned away from junction');
  }
  assert(Math.abs(start.x-158)<1);
  assert(Math.abs(mid.x-180)<1);
  const glance=opposite.heading-opposite.look;
  assert(glance>38&&glance<48,'expected one look towards the north row');
  for(const sample of [start,mid]){
    assert.equal(sample.state,'riding');
    assert.equal(sample.cruise,'true');
    assert.equal(sample.guide,'Guided');
    assert(Math.abs(sample.look-sample.heading)<2,'bike should face along the street here');
  }
  assert(mid.speed>1 && mid.speed<=2.54 && frames>400 && frames<800);
  assert(drift<2 && maxStep<.132,'bike skipped part of route');
  for(const sample of [end,parked]){
    assert.equal(sample.state,'arrived');
    assert.equal(sample.cruise,'false');
    assert.equal(sample.speed,0);
    assert(Math.abs(sample.x-210)<1.2);
    assert(sample.look>145,'camera did not turn to the right');
    assert(sample.error<12,'camera failed to finish looking toward the courtyard gate');
    const [x,y,depth]=sample.screen;
    assert(Math.abs(x)<1 && Math.abs(y)<1 && depth>0 && depth<1,'gate centre outside camera');
  }
  assert.equal(parked.x,end.x);
  assert.equal(parked.z,end.z);
  assert.match(notice,/Arrived · No\. 2, 18th Street/);
  assert(await page.locator('#bLake').isVisible());
  assert.equal(await page.locator('#bLake').textContent(),'View on map');
  // Continue the same playtest on 学院路 in the two travel directions.
  // A centreline pick should put the bicycle in its own lane. A road
  // with an island needs enough room to pass it without recovery.
  const through=await page.evaluate(dir=>{
    const {bike,tick,hop,setCruise}=window.ride;
    const mid=-523.45;
    hop(240.26,mid-13*dir,dir>0?Math.PI:0);
    setCruise(true);
    let nearest=Infinity,largest=0,samples=0,steps=0;
    for(;steps<350&&(bike.z-mid)*dir<8;steps++){
      const x=bike.x,z=bike.z;
      tick(.05);
      largest=Math.max(largest,Math.hypot(bike.x-x,bike.z-z));
      if(Math.abs(bike.z-mid)<3.4){
        nearest=Math.min(nearest,(240.26-bike.x)*dir);
        samples++;
      }
    }
    return {steps,samples,nearest,largest,road:bike.on?.r?.n};
  },button?1:-1);
  console.log('学院路',through);
  assert.equal(through.road,'学院路');
  assert(through.steps<350&&through.samples>15&&through.largest<.5,'ride interrupted at the booth');
  assert(through.nearest>1.45,'rider touched or crossed the island');
  assert.deepEqual(errors,[]);
  await page.close();
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const routes=process.argv.slice(2);
    for(const hash of routes.length?routes:['#ride9','#garden','#ride18','#haojing','#kornville','#kangyi','#kangyifront','#yuzheng','#yuzhengride','#haiqing','#yueming','#shanquan','#hujing','#cqu','#bqu','#aqu','#equ','#yihu','#tianhu','#breeze','#yuxian','#huoli','#mingdu','#station','#yuxiu','#estates','#culture','#mingwang','#club','#wonderland','#fuyi','#terminal','#busyard','#office','#academy','#xueyuan','#hospital','#hujing1','#yard','#xiaofeng','#lakeside','#crescent'])await run(browser,hash);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
