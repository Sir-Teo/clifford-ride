// Local diagnostic. Drive cars from parallel or angled bays out into an adjoining motor
// lane. A failed attempt means the template needs inspection, not that
// the car is stuck. JSON contains the actual pedal and steering schedule.
// BAY_BEYOND < distance from lane edge <= BAY_RANGE limits the search to
// a new band without replaying the previously checked inner spaces.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
async function audit(touch){
  const quality=touch?'compact':'full';
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  url.searchParams.set('quality',quality);
  url.hash='campus/gardengate';
  const browser=await (touch?webkit:chromium).launch(touch?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1060,height:642},
      hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
    });
    await p.route('**/app.js',async route=>{
      const response=await route.fetch();
      const body=(await response.text()).replace('window.ride={','window.ride={indexCar,access,thingH,by,surf,blocked,clearFoot,nearRoad,playerModel,');
      await route.fulfill({response,body});
    });
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:150000});
    const report=await p.evaluate(async({select,limit,bays,min,range,outer})=>{
      const W=await import('./world.js'),estate=W.pts(W.D.estate[0]);
      const {canReverse}=await import('./road-direction.js');
      const {drivingStreet}=await import('./player-drive.js');
      const {access,thingH,by,surf,blocked,clearFoot,driving,veh,nearRoad,playerModel}=ride;
      const {bayTurns,bayShuffles}=bays?await import('./tools/bay-steering.js'):{};
      const filter=new RegExp(select),rows=[],missed=[];
      const doors=[[1.6,0],[-1.6,0],[0,3.1],[0,-3.1],[1.48,1],[-1.48,1],
        [1.48,-1],[-1.48,-1],[.85,3.1],[-.85,3.1],[.85,-3.1],[-.85,-3.1]];
      // Restore the original row after every attempt. Other parked cars
      // remain solid. Do not queue moving vehicles across scripted runs.
      veh.length=0;
      access.leave=()=>{};
      // Every trial uses a fresh door selection instead of a shortcut
      // back to the car driven by the previous trial.
      const lookup=access.nearby;
      access.nearby=p=>lookup(p);
      // Entries are reverse duration, initial steering sign, extra frames
      // of lock, optional lookahead offset and optional pair of turn lengths.
      // A negative first turn length means both turns are in reverse.
      const attempts=[[0,0,0],[10,0,0],[9,-1,0],[6,-1,0],[0,0,3],[11,0,3],[0,0,-3],[9,-1,-3],[10,-1,2],[12,0,-3],[0,0,-5],[0,0,5],[13,-1,-2],[5,0,2],[14,0,1],[4,-1,-4]];
      // On bends, steer toward a point in the actual lane instead of
      // driving straight past the exit. Save the inputs for replay.
      for(const inset of [0,.85,-.85])for(const reverse of [0,10])
        for(const early of [-3,2])attempts.push([reverse,0,early,inset]);
      // Shorter counter-steer and a longer run for narrow hillside
      // roads. Keep the ordinary cases cheap by trying these last.
      for(const rev of [0,10,8,5])for(const start of [23,19,15,26,11])
        for(const counter of [start-1,start+3,start-6,start+8])
          attempts.push([rev,-1,0,null,start,counter]);
      // At the last bay before a T junction a driver can reverse into
      // the lane to gain enough space for the forward turn.
      for(const steer of [1,0,-1])for(const n of [26,23,29,20,32])
        for(const m of [n+2,n-3,n+7,n-7])attempts.push([0,steer,0,null,-n,m]);
      // At the tight outside bend on 112 the tail must swing clear
      // before backing out. Pull forward first, then reverse in an S.
      if(!bays)for(const sign of [1,-1])attempts.push([
        [10,.2,sign],[10,0,-sign],[21,-.6,-sign],[25,-.6,sign],[22,-.6,0],[12,0,0]
      ]);
      let inspected=0;
      for(const t of by[4].a){
        if(t.deckY!=null)continue;
        const {x,z,s}=t,sn=Math.sin(s),cs=Math.cos(s);
        const lane=nearRoad(x,z,drivingStreet);
        const inside=W.inside(estate,x,z);
        if(bays&&inside===outer)continue;
        // The local road index can be empty in a large court. Count
        // these once in the open-ended band, for district route checks.
        if(!lane){
          if(bays&&range===Infinity&&select==='.'){
            inspected++;
            missed.push({x,z,road:null,inside});
          }
          continue;
        }
        if(!filter.test(String(lane.r.i))||lane.e<=min||lane.e>range)continue;
        const delta=Math.atan2(lane.tx,lane.tz)-s;
        const parallel=lane.e<=3&&Math.abs(Math.sin(delta))<=Math.sin(Math.PI/15);
        if(bays===parallel)continue;
        const side=-Math.sign((lane.x-x)*cs-(lane.z-z)*sn)||1;
        const a=Math.atan(Math.tan(delta));
        const target=Math.min(6,lane.d-Math.max(0,Math.min(1.6,(lane.r.w-5)*.28))-side*a*9);
        const player={dist:0};
        const door=doors.some(([u,v])=>{
          const X=x+cs*u+sn*v,Z=z-sn*u+cs*v;
          if(!clearFoot(X,Z,.3)||blocked(X,Z))return false;
          Object.assign(player,{x:X,z:Z,h:Math.atan2(x-X,Z-z),y:surf(X,Z)});
          return lookup(player)?.parked===t;
        });
        if(!door)throw Error('No door '+[x,z]);
        const start={...player};
        const row={x,z,road:lane.r.i,side,inside};
        let ok=false,best=0,tries=0;
        // At 20 Hz and 20% throttle, two opposite full-lock sweeps
        // move the car sideways by roughly 0.3 m per extra frame.
        const n=Math.max(14,Math.min(31,Math.round(20+(target-2.37)*3.4)));
        const direction=Math.sign(Math.cos(delta))||1;
        const sameRoad=r=>r===lane.r;
        // The outside car at 山泉居 must take the left fork onto 12.
        // Continuing along 15 would enter the inbound section backwards.
        const fork=lane.r.i===15&&Math.hypot(x+1171.769,z-145.707)<.05;
        // A shallow bay or a rank farther back can require the same
        // two opposed turns as a kerbside car.
        const plans=fork?[[]]:bays?function*(){
          yield* bayTurns(t,lane,canReverse(lane.r,lane.at),1.35);
          if(Math.abs(Math.sin(delta))<.75)yield* attempts;
          yield* bayShuffles(t,lane,canReverse(lane.r,lane.at));
          // 康怡居 fountain. Reverse onto a changing tangent, then
          // straighten before reaching the inner edge of the circle.
          if(lane.r.i===447)for(const lead of [34,32])
            for(const [lock,roll] of [[37,5],[34,9],[35,9],[36,9]])
              yield [[lead,-.59375,0],[lock,-.59375,1],[roll,-.59375,0],[12,0,0]];
        }():attempts;
        for(const plan of plans){
          const arc=Array.isArray(plan[0]);
          const [rev,back,offset,inset,startTurn,counter]=arc?[]:plan;
          if(++tries>limit)break;
          Object.assign(player,start);
          if(!driving.enter(player,player,0)||driving.car.x!==x||driving.car.z!==z)throw Error('Entry '+[x,z]);
          const c=driving.car;
          const stages=arc?plan:fork?
            [[9,-1,0],[12,0,1],[20,.2,1],[44,.2,-1],[20,.2,0],[10,0,0]]:
            startTurn<0?
            [[10,0,back*side],[-startTurn,-.6,side],[counter,-.6,-side],[20,-.6,0],[12,0,0]]:
            startTurn?
            [[rev,-1,back*side],[10,0,side],[startTurn,.25,side],[counter,.25,-side],[22,.25,0],[14,0,0]]:
            [[rev,-1,back*side],[12,0,side],[n+offset,.2,side],[n+offset+2+Math.round(side*a/.04275),.2,-side],[24,.2,0],[10,0,0]];
          if(inset!=null)stages.length=3;
          let hit=false;
          drive:for(const [frames,gas,steer] of stages)for(let j=0;j<frames;j++){
            const v=Math.abs(c.v);
            driving.move(player,.05,{gas,steer,brake:!gas,wet:0},0);
            if(gas?c.brake:v>.551&&!c.v){hit=true;break drive}
          }
          if(inset!=null&&!hit)for(let i=0;i<90;i++){
            const at=nearRoad(c.x,c.z,sameRoad)?.at;
            if(at==null)break;
            const [u,v,tx,tz]=W.at(lane.r,Math.max(0,Math.min(lane.r.len,at+4*direction)));
            const turn=Math.atan2(u-c.x-tz*inset,c.z-v-tx*inset)-c.h;
            const steer=Math.max(-1,Math.min(1,2.3*Math.atan2(Math.sin(turn),Math.cos(turn))-.45*c.steer));
            const brake=Math.hypot(c.x-x,c.z-z)>8.7;
            const gas=brake?0:.2;
            stages.push([1,gas,steer]);
            const speed=c.v;
            driving.move(player,.05,{gas,steer,brake,wet:0},0);
            if(brake?speed>.551&&!c.v:c.brake){hit=true;break}
            if(!c.v)break;
          }
          const dist=Math.hypot(c.x-x,c.z-z),end=player.on;
          best=Math.max(best,dist);
          if(!hit&&!c.v&&dist>=8&&end?.e< -1.15&&Math.abs(Math.sin(c.h+Math.atan2(end.tx,end.tz)))<.25){
            const h=playerModel.halfLength-.91;
            const aligned=canReverse(end.r,end.at)||Math.cos(c.h+Math.atan2(end.tx,end.tz))<0;
            if((aligned||!bays)&&[-h,h].every(l=>nearRoad(c.x+l*Math.sin(c.h),c.z-l*Math.cos(c.h),drivingStreet)?.e<-.5)
              &&driving.exit(player)){
              Object.assign(row,{aligned,to:end.r.i,dist:+dist.toFixed(2),tries,stages});
              ok=true;
            }
          }
          driving.park();t.taken=false;ride.indexCar(thingH,t);
          if(ok)break;
        }
        inspected++;
        if(ok)rows.push(row);else missed.push({...row,best:+best.toFixed(2)});
      }
      return {quality:ride.quality,inspected,rows,missed};
    },{select:process.env.SELECT||'.',limit:Number(process.env.ATTEMPTS||Infinity),bays:!!process.env.BAY_TURNS,outer:!!process.env.BAY_OUTSIDE,
      min:Number(process.env.BAY_BEYOND||-Infinity),range:Number(process.env.BAY_RANGE||3)});
    console.log(JSON.stringify(report));
    console.error(quality,report.inspected,process.env.BAY_TURNS?'other spaces':'parallel spaces',report.rows.length,'departures',report.missed.length,'to review');
    assert.equal(report.quality,quality);
    const estate=report.rows.filter(r=>r.inside);
    console.error(quality,estate.length,'inside',estate.filter(r=>r.aligned).length,'aligned',
      report.rows.filter(r=>!r.aligned).length,'opposing departures across the map');
    assert(report.inspected>0);
    if(!process.env.ATTEMPTS&&!process.env.BAY_TURNS){
      assert.deepEqual(report.missed,[]);
      assert.deepEqual(report.rows.filter(r=>!r.aligned),[]);
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
audit(!!process.env.WEBKIT).catch(e=>{console.error(e);process.exitCode=1});
