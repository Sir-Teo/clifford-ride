// Follow real crowd rows through the per-camera culling pass. Run again
// with WEBKIT=1 for the lightweight figures on a touch viewport.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const {writeFileSync}=require('node:fs');
const {join}=require('node:path');

(async()=>{
  const phone=!!process.env.WEBKIT,quality=phone?'compact':'full';
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  url.searchParams.set('quality',quality);
  url.hash='campus/gardengate';
  const browser=await (phone?webkit:chromium).launch(phone?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
  });
  try{
    const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:960,height:540},
      hasTouch:phone,isMobile:phone,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const next=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:next(f);
    });
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:120000});
    if(!phone)await p.waitForFunction(()=>ride.S.children.some(m=>m.geometry?.attributes.iF));
    const results=await p.evaluate(async({phone,save})=>{
      const {R,cam,player,tick,render,life}=ride;
      if(ride.quality!==(phone?'compact':'full')||ride.mode!=='ride')throw Error('Wrong profile');
      const {ground}=await import('./world.js');
      const poses=[
        ['stop',-490,70,-498.19,70],
        ['northStop',-130,-457,-124,-458.25],
        ['twelfth',-129,-293.5,-122.82,-294.12],
        ['seventh',-129,-100.3,-122.7,-100.3],
        ['track',-581,1,-593,1],
        ['canal',757.2,-821.3,757.2,-829.6],
        ['lake',590.28,823.28,576,809],
        ['plaza',315,-324,315,-318],
        ['tents',353,-476,361.6,-476],
        ['yueStop',-983,708,-978.3,703.3],
        ['clubStop',-1083,538,-1077,535.7],
        ['firstStop',-111.6,34,-111.66,28.5],
        ['banshan',1217.5,224,1217.5,228.77],
        ['fifteenGate',77.4,-434.9,76.78,-428.58],
        ['yiyunRow',-1104,646,-1109.25,647],
        ['yiyunGate',-1050,644,-1054.95,644.87],
        ['qingyiPlay',-173.65,-288.85,-182.5,-289.92],
        ['shanGate',-1187.55,-38.64,-1183.25,-40.52],
        ['wuuCase',326.5,-614.7,326.5,-619.5],
        ['lakeSand',339,851,356,836],
        ['westApron',294,-300,294,-317.8],
      ];
      const rows=[];
      for(const [area,x,z,X,Z] of poses){
        const school=area==='westApron'||area==='plaza'||area==='tents';
        const crowd=school?life.campus.filter(o=>area==='westApron'?o.path.eastWest&&o.path.z===-317.8:o.chat&&o.path.day):life.estate;
        const floor=area==='tents'?crowd.find(o=>o.path.deck).deck:area==='canal'?38.48:ground(x,z);
        Object.assign(player,{x,z,y:floor,h:Math.atan2(X-x,z-Z),v:0});
        tick(.05);
        cam.position.set(x,floor+1.82,z);
        cam.lookAt(X,floor+1,Z);
        const step=dt=>life.update(dt,x,z,true,99,player);
        function frame(){
          step(0);
          const direct=R.renderBufferDirect,seen=new Map();
          let cost=0,calls=0;
          R.renderBufferDirect=function(camera,scene,g,mat,m,group){
            const n=R.info.render.triangles;
            direct.call(this,camera,scene,g,mat,m,group);
            const pose=phone?g.attributes.iA:g.attributes.iF;
            if(camera!==cam||!pose||!m.count)return;
            calls++;
            const triangles=(R.info.render.triangles-n)/m.count;
            for(let i=0;i<m.count;i++){
              const v=cam.position.clone().fromArray(m.instanceMatrix.array,16*i+12);
              const o=crowd.find(a=>a.visible&&Math.hypot(a.x-v.x,a.z-v.z)<.005);
              if(!o||!school&&o.path.area!==area)continue;
              if(!Number.isFinite(o.ground)||Math.abs(v.y-o.ground)>.16)throw Error('Wrong location at '+area);
              cost+=triangles;
              v.y+=.8;
              v.project(cam);
              if(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))>=1)continue;
              // Compact talkers hold both feet still and move one elbow (iA.w).
              seen.set(o,{x:o.x,z:o.z,pose:[pose.getX(i),pose.getY(i),phone?pose.getW(i):pose.getZ(i)]});
            }
          };
          try{render()}finally{R.renderBufferDirect=direct}
          if(R.getContext().getError())throw Error('GL error at '+area);
          return {seen,cost,calls,triangles:R.info.render.triangles,draws:R.info.render.calls};
        }
        const a=frame();
        for(let i=0;i<12;i++)step(.05);
        const b=frame(),motion=[];
        for(const [o,u] of b.seen){
          const v=a.seen.get(o);
          if(!v)continue;
          motion.push({distance:Math.hypot(u.x-v.x,u.z-v.z),
            animated:u.pose.every(Number.isFinite)&&u.pose.some((n,i)=>n!==v.pose[i])});
        }
        rows.push({area,motion,cost:Math.max(a.cost,b.cost),calls:Math.max(a.calls,b.calls),triangles:b.triangles,draws:b.draws,
          shot:save?R.domElement.toDataURL('image/jpeg',.92).split(',')[1]:null});
        if(['seventh','northStop','twelfth','yueStop','clubStop','firstStop'].includes(area)){
          const count=()=>life.estate.filter(o=>o.visible&&o.path.area===area).length;
          life.update(0,x,z,true,99,player,false,1);
          if(count()!==motion.length)throw Error('Lost sheltered people in rain at '+area);
          life.update(0,x,z,true,99,player,true);
          if(count())throw Error('Daytime group still present at night at '+area);
        }
        if(['banshan','fifteenGate','yiyunGate','yiyunRow','shanGate','qingyiPlay'].includes(area)){
          life.update(0,x,z,true,99,player,true);
          if(crowd.some(o=>o.path.area===area&&o.visible))throw Error('Night at '+area);
        }
        if(area==='track'||area==='qingyiPlay'){
          life.update(0,x,z,true,99,player,false,1);
          if(life.estate.some(o=>o.path.area===area&&o.visible))throw Error('Wet site still occupied '+area);
        }
      }
      life.update(0,player.x,player.z,false,99,player);
      if(life.estate.some(o=>o.visible))throw Error('Stale pedestrians after leaving street view');
      return rows;
    },{phone,save:!!process.env.SHOTS});
    for(const {shot,...r} of results){
      console.log(quality,r);
      if(shot)writeFileSync(join(process.env.SHOTS,quality+'-'+r.area+'.jpg'),Buffer.from(shot,'base64'));
    }
    const stationary={wuuCase:2,shanGate:1,banshan:2,fifteenGate:2,yiyunRow:2,yiyunGate:1,plaza:2,tents:2,stop:3,northStop:1,seventh:2,twelfth:1,
      yueStop:3,clubStop:2,firstStop:1};
    for(const {area,motion,cost,calls} of results){
      // Main camera only. Allow a little headroom over 3,492 and 25,576 triangles.
      assert.ok(cost>0&&cost<(phone?4000:30000),area+' person triangles '+cost);
      assert.ok(calls>0&&calls<=(phone?2:24),area+' crowd calls '+calls);
      if(area==='qingyiPlay'){
        assert.equal(motion.length,2);
        assert.ok(motion.some(m=>m.distance<.01));
        assert.ok(motion.some(m=>m.animated&&m.distance>.6&&m.distance<.7));
      }else if(area in stationary){
        assert.equal(motion.length,stationary[area],area);
        assert.ok(motion.every(m=>m.distance<.01));
        // The reader and the passenger watching the road have no conversation gesture.
        if(motion.length>1&&!(phone&&area==='clubStop'))
          assert.ok(motion.filter(m=>m.animated).length>=2,area);
      }else{
        assert.equal(motion.length,area==='canal'||area==='lake'?3:2,area);
        assert.ok(motion.every(m=>m.animated&&m.distance>(area==='lakeSand' ? .54 : .6)&&m.distance<1),area);
      }
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
