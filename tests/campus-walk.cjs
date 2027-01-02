// Browser integration. Advance simulation time deterministically so the
// route also runs on software WebGL at low frame rates.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const {mkdirSync}=require('node:fs');
const {pace}=require('../foot-move.js');
const apple=!!process.env.WEBKIT,quality=process.env.QUALITY||'compact';
const out=process.env.SHOTS;
// Outdoors people jog and Shift sprints. Indoors they walk, and Shift jogs.
const walk=pace.jog,sprint=pace.sprint,stroll=pace.walk*.9;
(async()=>{
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  url.searchParams.set('quality',quality);
  const browser=await (apple?webkit:chromium).launch(apple?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:apple?{width:375,height:812}:{width:1200,height:740},
      hasTouch:apple,reducedMotion:'reduce'});
    const errors=[],interiors=[],failed=[],models=[];
    if(process.env.PACKED_MODELS){
      p.on('request',r=>{
        const file=new URL(r.url()).pathname.split('/').pop();
        if(/^(cars|scooter|walker|people-base|people-extra|people-index|folk)\.(bin|json)$/.test(file))models.push(file);
      });
      p.on('console',m=>{
        if(/Using the built-in (cars|scooters|walker)|Using the plain figures|Using six avatars|Skipping avatar/.test(m.text()))errors.push(m.text());
      });
    }
    p.on('requestfailed',r=>failed.push([r.url(),r.failure()?.errorText]));
    p.on('request',r=>{
      if(/\/school-interior-bundle(?:-[\w-]+)?\.js$/.test(new URL(r.url()).pathname))interiors.push(r.url());
    });
    p.setDefaultTimeout(240000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error'&&/shader|WebGL|THREE|Game startup failed/.test(m.text()))errors.push(m.text().slice(0,210))});
    await p.addInitScript(()=>{
      const frame=requestAnimationFrame;
      window.requestAnimationFrame=fn=>{
        if(fn.name!=='frame')return frame(fn);
        window.renderGame=fn;return 0;
      };
    });
    await p.goto(url.href,{waitUntil:'domcontentloaded'});
    await p.waitForSelector('#load:not(.failed)',{state:'detached'});
    if(await p.locator('#load.failed').count())
      throw Error('Campus startup failed '+JSON.stringify({errors,failed:failed.slice(0,5)}));
    const snap=async name=>{
      if(!out)return;
      mkdirSync(out,{recursive:true});
      await p.screenshot({path:out+'/campus-'+(apple?'phone':quality)+'-'+name+'.jpg',quality:89});
    };
    const tick=async (n,draw=false,z,pace)=>{
      const stats=await p.evaluate(({n,draw,z,pace})=>{
        const {player:b,cam,R}=ride;
        for(let i=0;i<n;i++){
          if(z===undefined)ride.tick(.05);
          else{
            const gap=Math.abs(z-b.z);
            if(gap<.005)break;
            ride.tick(Math.min(.05,gap/pace));
          }
        }
        if(z!==undefined&&Math.abs(z-b.z)>.01)throw Error('Blocked at '+[b.x,b.z]+' heading to z='+z);
        if(draw)ride.render();
        return [b.x,b.y,b.z,b.h,b.v,...cam.position.toArray(),R.getContext().getError()];
      },{n,draw,z,pace});
      assert.ok(stats.every(Number.isFinite));
      assert.equal(stats.pop(),0);
      return stats;
    };
    // Stop at the same physical landmarks regardless of the acceleration
    // curve. The tick cap is only a guard against a blocked route.
    const toZ=(z,pace=walk)=>tick(900,true,z,pace);
    const rest=async()=>{for(let i=0;i<8;i++)await tick(1);return tick(1)};
    assert.deepEqual(interiors,[],'aerial overview should skip school interiors');
    // Leave the start map as a player does, then travel to the lawn.
    await p.click('#startMap .qfStart');
    await p.waitForSelector('#startMap',{state:'detached'});
    // Frames are held back in this test, so advance the landing by hand.
    await p.waitForFunction(()=>{ride.tick(.05);return ride.mode==='ride'&&!ride.fly});
    await p.evaluate(()=>{ride.go('#walkschool')});
    await p.waitForFunction(()=>Math.hypot(ride.player.x-307.65,ride.player.z+142.1)<1);
    await p.waitForFunction(()=>ride.fly||ride.mode==='ride');
    assert.equal(interiors.length,1,'load school interiors on demand');
    const start=await tick(14,true);
    assert.ok(Math.abs(start[2]+142.1)<.05);
    assert.equal(new URL(p.url()).hash,'#walkschool');
    assert.equal(await p.locator('#rideSchool,#photoSchool,#placeSchool').count(),0);
    if(process.env.PACKED_MODELS){
      const full=await p.evaluate(()=>ride.quality==='full');
      await p.waitForFunction(full=>{
        const walker=ride.S.getObjectByName('Walker').getObjectByProperty('isSkinnedMesh',true);
        return !!walker.material.normalMap&&(!full||ride.S.children.filter(o=>o.geometry?.attributes?.sj).length>=30);
      },full,{timeout:30000}).catch(cause=>{
        throw Error('Model loading failed '+JSON.stringify({models,errors,failed:failed.slice(0,5)}),{cause});
      });
      assert.deepEqual(models.sort(),full?
        ['cars.bin','folk.bin','people-base.bin','scooter.bin']:['cars.bin','walker.bin']);
    }
    await snap('lawn');
    await p.keyboard.down('w');
    const launch=await tick(1);
    assert.ok(launch[4]>0&&launch[4]<walk,'walking accelerates from rest '+launch);
    const porch=await toZ(-127.07);
    assert.ok(porch[2]>-127.2&&porch[2]<-126.7);
    assert.ok(Math.abs(porch[4]-walk)<.02||Math.abs(porch[4]-stroll)<.02,'porch '+porch[4]);
    await snap('porch');
    const room=await toZ(-121.31);
    assert.ok(room[2]>-121.5&&room[2]<-121.2);
    assert.ok(room[1]>start[1]+.3&&room[1]<start[1]+.41);
    assert.ok((await p.locator('#street').innerText()).includes('classroom'));
    assert.ok(!await p.isVisible('#schoolTour'));
    await snap('class');
    const corridor=await toZ(-107.72);
    assert.ok(Math.abs(corridor[2]+107.72)<.05);
    await snap('reading');
    const yard=await toZ(-90.08);
    assert.ok(Math.abs(yard[2]+90.08)<.05);
    assert.equal(await p.evaluate(()=>ride.interior),'atrium');
    await snap('yard');
    await p.keyboard.up('w');await rest();
    await p.keyboard.down('s');await toZ(-121.31);
    await p.keyboard.up('s');
    assert.equal((await rest())[4],0);
    await p.keyboard.down('s');await p.keyboard.down('Shift');
    const burst=await tick(1);
    assert.ok(burst[4]>0&&burst[4]<sprint,'sprint accelerates from rest');
    const outside=await toZ(start[2],sprint);
    assert.ok(Math.abs(outside[2]-start[2])<.1&&Math.abs(outside[4]-sprint)<.02);
    await p.keyboard.up('Shift');await p.keyboard.up('s');
    assert.equal((await rest())[4],0);
    await tick(2);
    const {campusStops}=await import('../campus-grounds.js'),{schoolDirectory}=await import('../school-directory.js');
    const stops=campusStops.map(s=>s.id);
    assert.ok(stops.includes('lower')&&stops.includes('field')&&stops.length>=30);
    for(const id of stops){
      await p.evaluate(id=>ride.go('#campus/'+id),id);
      const [x,y,z]=await tick(12,!!out||id==='field');
      assert.equal(new URL(p.url()).hash,id==='lower'?'#walkschool':'#campus/'+id);
      await snap('stop-'+id);
      await p.keyboard.down('w');
      const [X,Y,Z]=await tick(6);
      await p.keyboard.up('w');
      assert.ok(Math.hypot(X-x,Z-z)>.35&&Math.abs(Y-y)<.65,[id,x,y,z,X,Y,Z].join());
    }
    const rooms=schoolDirectory.map(r=>r[0]);
    for(const id of ['lab','maker','secondary','robotics','drama','shelves'])assert.ok(rooms.includes(id));
    for(const id of rooms){
      await p.evaluate(id=>ride.go('#school/'+id),id);
      await tick(9,true);
      assert.equal(await p.evaluate(()=>ride.interior),id==='lower'?undefined:id);
      assert.equal(await p.isVisible('#schoolTour'),false);
      await snap('room-'+id);
      await p.keyboard.down('w');const stats=await tick(4);await p.keyboard.up('w');
      assert.ok(stats[4]>1.45,id+' '+stats[4]);
      await p.keyboard.down('s');await tick(56);await p.keyboard.up('s');
      assert.notEqual(await p.evaluate(()=>ride.interior),id);
      assert.deepEqual(errors,[]);
    }
    // Approach on foot from each outdoor bookmark. No room menu, new URL,
    // change of renderer or trigger key when crossing either threshold.
    const visits=await p.evaluate(({walk,sprint})=>{
      const {tick,key,player:b,R,render}=ride;
      // Come to rest before a corner, as a careful person does. One slow
      // frame is enough to lose all speed without covering any ground.
      const halt=()=>{
        const held={...key};
        for(const k in key)key[k]=0;
        tick(.35);Object.assign(key,held);
      };
      const $=id=>document.getElementById(id);
      const visited=[];
      function move(k,metres,goal){
        halt();
        // Distance works in both world and room coordinates. On room
        // transitions the first tick with the new room ID is the target.
        const start=b.dist,limit=Math.ceil((metres/1.5+2)/.05);
        key[k]=1;
        for(let i=0;i<limit;i++){
          const remaining=metres-(b.dist-start);
          if(!goal&&remaining<.001)break;
          tick(goal ? .05 : Math.min(.05,remaining/walk));
          if(goal&&(ride.interior||'out')===goal)break;
        }
        key[k]=0;halt();
        if(goal&&(ride.interior||'out')!==goal)throw Error('Expected '+goal+' at '+[b.x,b.z,b.h,ride.interior]);
        if(!goal&&Math.abs(b.dist-start-metres)>.01)throw Error('Blocked moving '+k+' at '+[b.x,b.z,ride.interior]);
        for(let i=0;i<3;i++)tick(.05);
        if($('schoolTour')?.open||ride.mode!=='ride'||R!==ride.R)throw Error('Unexpected scene change');
      }
      function start(id,section='grounds'){
        ride.go((section==='indoors'?'#school/':section==='xueyuan'?'#xueyuan/':section==='showcase'?'#showcase/':'#campus/')+id);
        for(let i=0;i<12;i++)tick(.05);
      }
      function room(name,from){
        move('w',32,name);render();
        if(R.getContext().getError())throw Error(name);
        visited.push(name);
        move('s',2.2,from);
      }
      start('upper');move('w',31,'upper');
      const lawnHash=location.hash;
      room('classroom','upper');move('s',16,'out');
      if(location.hash!==lawnHash)throw Error('Lost '+lawnHash);
      // Walk from 学院路 through both open doors in Upper Elementary.
      // A room shortcut would freeze or relocate the estate walker.
      start('facade','xueyuan');
      const walker=ride.S.getObjectByName('Walker');
      const origin=location.hash;
      key.w=key.shift=1;
      for(const [x,z] of [[275.4,-154.4],[307.65,-152.45],[307.65,-201.42]]){
        halt();
        for(let j=0;j<450;j++){
          const distance=Math.hypot(x-b.x,z-b.z);
          if(distance<.04)break;
          const px=b.x,pz=b.z;
          b.h=Math.atan2(x-px,pz-z);
          tick(Math.min(.05,distance/sprint));
          if(Math.hypot(b.x-px,b.z-pz)>.37||walker.parent!==ride.S)throw Error('Upper entrance jump');
        }
        if(Math.hypot(x-b.x,z-b.z)>.06||location.hash!==origin||document.querySelector('dialog[open]'))
          throw Error('Street to Upper Elementary '+[b.x,b.z,x,z]);
      }
      key.w=key.shift=0;halt();
      if(ride.interior!=='classroom')throw Error('Missing classroom');
      render();
      if(R.info.render.triangles>65000||R.getContext().getError())throw Error('Upper classroom render');
      b.h=Math.PI;
      move('w',37.8);
      if(ride.interior||Math.abs(b.z+163.62)>.6||location.hash!==origin)throw Error('Upper return');
      // The complete street-to-class walk. Cross the main gate, pass
      // between the blue lanes and Upper Elementary, then turn west for 105.
      start('facade','xueyuan');
      const streetHash=location.hash;
      const to105=[[304.5,-307.75],[304.5,-329.26],[290.45,-329.26],[290.45,-336.45]];
      key.w=key.shift=1;
      for(const [x,z] of [[275.4,-154.4],[275.4,-242],[275.4,-307.75],...to105]){
        halt();
        for(let j=0;j<900;j++){
          const distance=Math.hypot(x-b.x,z-b.z);
          if(distance<.04)break;
          b.h=Math.atan2(x-b.x,b.z-z);
          tick(Math.min(.05,distance/sprint));
        }
        if(z===-242&&ride.cam.position.z-b.z<3.35)throw Error('Hedge clips the classroom walk');
        if(Math.hypot(x-b.x,z-b.z)>.06||ride.interior||location.hash!==streetHash||
          document.querySelector('dialog[open]'))throw Error('Street to 105 '+[b.x,b.z,x,z]);
      }
      key.w=key.shift=0;halt();
      render();
      if(R.getContext().getError())throw Error('Street to 105 render');
      function followPath(path,hash,fast=false){
        key.w=1;key.shift=+fast;
        for(const [x,z,expect] of path){
          halt();
          for(let j=0;j<450;j++){
            const distance=Math.hypot(x-b.x,z-b.z);
            if(distance<.008)break;
            const px=b.x,pz=b.z,py=b.y;
            b.h=Math.atan2(x-b.x,b.z-z);
            tick(Math.min(.05,distance/(fast?sprint:walk)));
            if(Math.hypot(b.x-px,b.z-pz)>.37||Math.abs(b.y-py)>.21||walker.parent!==ride.S)throw Error('Campus jump '+[b.x,b.z,b.y,py]);
          }
          if(Math.hypot(x-b.x,z-b.z)>.02||location.hash!==hash||ride.interior!==expect)
            throw Error('Campus route '+[b.x,b.z,x,z,ride.interior]);
        }
        key.w=key.shift=0;halt();
      }
      // Complete the loop through the bus yard on the same visit.
      followPath([[290.45,-329.26],[304.5,-329.26],[304.5,-307.75],[265,-307.75],
        [265,-282],[262,-276],[262,-255]],streetHash,true);
      render();
      if(!ride.S.getObjectByName('Clifford school buses · 2022')?.visible||
        !/School bus yard|西侧校车场/.test($('street').textContent)||Math.abs(b.y-33.183)>.02||
        R.getContext().getError())throw Error('Gate 5 to bus yard '+[b.x,b.y,b.z,$('street').textContent]);
      followPath([[262,-225.1],[265,-225.1],[265,-179.15],[270.3,-174.9],
        [275.4,-169.6],[275.4,-154.4],[239,-154.4]],streetHash,true);
      // Follow the west pavement from booth 28 to the crossing. Take
      // the separate wicket, turn behind the shade roof and walk to 105.
      start('booth28','xueyuan');
      key.w=key.shift=1;
      for(const [x,z] of [[233.48,-391],[233.4,-355],[233.51,-298.8],[247.1,-298.8],
        [247.1,-303.23],[258.125,-303.23],[258.125,-307.75],...to105]){
        halt();
        for(let j=0;j<650;j++){
          const distance=Math.hypot(x-b.x,z-b.z);
          if(distance<.04)break;
          b.h=Math.atan2(x-b.x,b.z-z);
          tick(Math.min(.05,distance/sprint));
        }
        if(Math.hypot(x-b.x,z-b.z)>.06||ride.interior||location.hash!=='#xueyuan/booth28')
          throw Error('Pedestrian gate '+[b.x,b.z,x,z]);
      }
      key.w=key.shift=0;halt();
      // From 小广场 turn right inside the Secondary entrance. The
      // return flight and the CA classroom are both on the same scene.
      function walkHigh(path){
        const hash=location.hash;
        key.w=1;
        for(const [u,d,rise] of path){
          const x=306.75-u,z=-284+d;
          halt();
          for(let j=0;j<370;j++){
            const len=Math.hypot(b.x-x,b.z-z);
            if(len<.01)break;
            b.h=Math.atan2(x-b.x,b.z-z);
            const px=b.x,py=b.y,pz=b.z;
            tick(Math.min(.05,len/walk));
            if(Math.hypot(px-b.x,pz-b.z)>.2||Math.abs(b.y-py)>.21||walker.parent!==ride.S)
              throw Error('Jump on Secondary stair '+[b.x,b.y,b.z]);
          }
          if(Math.hypot(b.x-x,b.z-z)>.02||Math.abs(b.y-33.045-rise)>.04||location.hash!==hash)
            throw Error('Blocked on Secondary stair '+[u,d,b.x,b.y,b.z]);
        }
        key.w=0;halt();
        for(let j=0;j<3;j++)tick(.05);
      }
      // Look back out from 105 and cross to the opposite entrance,
      // still on the walk that began on 学院路 by the parking booth.
      b.h=Math.PI;move('w',7.19);move('a',14.05);move('w',21.51);
      b.h=Math.PI/2;move('w',2.25);
      const steps=[[0,-3,0],[0,3.77,0],[6.73,3.77,1.8],[6.73,6.23,1.8],[0,6.23,3.6],[0,9.04,3.6]];
      walkHigh(steps);
      // The four rooms off the opposite gallery keep the same camera,
      // second-floor height and street address on both sides of the sill.
      walkHigh([[0,14.91,3.6]]);
      for(const [id,u,d] of [['secondary',-6.32,22.02],['science',-6.67,6.59],
        ['lab',-17.1,8.53],['dining',-18.82,35.56]]){
        walkHigh([[u,14.91,3.6],[u,d,3.6]]);
        if(ride.interior!==id)throw Error('Missing study room '+[id,ride.interior]);
        visited.push(id);render();
        if(R.getContext().getError())throw Error(id+' render');
        walkHigh([[u,14.91,3.6]]);
        if(ride.interior!=='high')throw Error('Gallery return '+id);
      }
      walkHigh([[0,14.91,3.6],[4.23,14.91,3.6]]);
      if(ride.interior!=='ca')throw Error('CA door');
      visited.push('ca');
      render();
      if(R.info.render.triangles>65000||R.getContext().getError())throw Error('CA room render');
      walkHigh([[0,14.91,3.6],...steps.slice().reverse()]);
      if(ride.interior||location.hash!=='#xueyuan/booth28')throw Error('Secondary exit');
      // The two new pictures are entrances on foot. Their initial
      // bearings should take the walker through the opening in each.
      start('bend');
      move('w',10.2);
      if(Math.hypot(b.x-278.93,b.z+406.23)>.08)throw Error('Pergola '+[b.x,b.z]);
      b.h=Math.PI/2;
      move('w',9.2);
      start('wicket');
      move('w',9.665);
      if(Math.hypot(b.x-258.125,b.z+303.23)>.06)throw Error('Gate 5 on foot '+[b.x,b.z]);
      start('gatefive');
      // Turn north at the centre of the International Building's south apron.
      move('w',57.63);
      b.h=0;
      move('w',21.51);move('a',14.05);move('w',7.19);
      if(Math.abs(b.x-290.45)>.05||Math.abs(b.z+336.45)>.08||ride.interior||
        !$('street').innerText.includes('105'))throw Error('Gate 5 to 105 '+[b.x,b.z]);
      // Walk across the apron, turn into each lesson and return the
      // same way with the original renderer and address.
      for(const [offset,no] of [[-14.05,105],[-24.32,104],[10.27,106],[19.94,108]]){
        start('international');
        const hash=location.hash;
        move('w',15.66);
        move(offset<0?'a':'d',Math.abs(offset));
        move('w',7.2);
        if(Math.abs(b.x-304.5-offset)>.05||Math.abs(b.z+336.46)>.09||
          ride.interior||!$('street').innerText.includes(no))throw Error('Class '+no+' '+[b.x,b.z,$('street').innerText]);
        move('d',5.94);render();
        if(R.getContext().getError()||b.x<310.25+offset)throw Error('Aisle '+no);
        move('a',5.94);move('s',7.2);
        move(offset<0?'d':'a',Math.abs(offset));
        move('s',15.66);render();
        if(location.hash!==hash||Math.abs(b.x-304.5)>.07||Math.abs(b.z+313.6)>.12||
          ride.interior||R.getContext().getError())throw Error('Return '+no+' '+[b.x,b.z]);
      }
      // The opening under the gym canopy leads to the same gallery
      // as the front steps. Visit the court and return through 108.
      start('international');
      const courtsHash=location.hash,turn=[333.43,-329.26],foot=[333.43,-339.35],corner=[336.96,-339.35];
      followPath([[304.5,-329.26],turn,[333.43,-335.5]],courtsHash,true);
      render();
      if(!/East stairs|国际楼东梯/.test($('street').textContent)||b.y<30.98||b.y>31.09)
        throw Error('East stair '+[b.x,b.y,b.z,$('street').textContent]);
      followPath([foot,corner,[336.96,-386],corner,[396.2,-339.35]],courtsHash,true);
      render();
      if(!/Court walk|篮球场步道/.test($('street').textContent)||R.getContext().getError())
        throw Error('Court walk '+[b.x,b.z,$('street').textContent]);
      followPath([[394,-348],[368,-348],[368,-339.35],corner,foot,turn,
        [324.44,-329.26],[324.44,-336.45]],courtsHash,true);
      if(!$('street').textContent.includes('108'))throw Error('Court return to 108');
      followPath([[324.44,-329.26],[304.5,-329.26],[304.5,-319.2],
        [336.96,-319.2],corner],courtsHash,true);
      render();
      if(R.getContext().getError()||document.querySelector('dialog[open]'))throw Error('Plaza to court');
      // Use the same staircase and both landings on each floor.
      start('international');move('w',15.66);
      const base=b.y;
      move('d',16.4);move('s',1.28);move('d',9.2);
      if(Math.abs(b.y-base-3.6)>.06)throw Error('Top landing '+[b.x,b.z,b.y,base]);
      move('w',1.28);
      let v=25.6;
      for(const [z,no] of [[10.27,210],[0,204],[-10.27,201]]){
        move('a',v-z);v=z;
        move('w',7.2);move('d',5.73);render();
        if(!$('street').innerText.includes(no)||Math.abs(b.y-base-3.6)>.06||ride.interior||
           R.getContext().getError())throw Error('Upstairs '+[no,b.x,b.y,b.z,$('street').innerText]);
        move('a',5.73);move('s',7.2);
      }
      const higher=[
        [[10.27,303],[0,302]],
        [[10.27,408],[0,407],[-10.27,405]],
        [[10.27,510],[0,503],[-10.27,502]]
      ];
      const hash=location.hash;
      for(const [i,classes] of higher.entries()){
        move('d',16.4-v);move('s',1.28);move('d',9.2);move('w',1.28);
        v=25.6;
        for(const [z,no] of classes){
          move('a',v-z);v=z;
          move('w',7.2);move('d',5.73);render();
          if(!$('street').innerText.includes(no)||Math.abs(b.y-base-(i+2)*3.6)>.06||
            ride.interior||R.getContext().getError()||location.hash!==hash)
            throw Error('Open Day '+[no,b.x,b.y,b.z,$('street').innerText]);
          move('a',5.73);move('s',7.2);
        }
      }
      for(let i=3;i>=0;i--){
        move('d',25.6-v);move('s',1.28);move('a',9.2);move('w',1.28);
        v=16.4;
        if(Math.abs(b.y-base-i*3.6)>.06)throw Error('Landing '+[i,b.x,b.z,b.y]);
      }
      move('a',16.4);
      if(Math.abs(b.y-base)>.06||ride.interior)throw Error('Ground floor return');
      move('s',15.66);
      // Cross 学院路 at the wicket, round the end of the fence, enter via
      // the landing, then pass the open studio door. Return by the ramp.
      start('recreation','xueyuan');
      const gymHash=location.hash;
      const recreation=(path,fast)=>followPath(path,gymHash,fast);
      recreation([[233.51,-298.8],[247.1,-298.8],[247.1,-303.23],[258.125,-303.23],[258.125,-307.75],[254.67,-307.75],[254.67,-373.95],[257.55,-373.95]],true);
      const roomNames=['Weight room · 健身室','First floor gym · 一楼球场','Dance · 舞蹈室','Spring concert · 春季音乐会','Alumni assembly · 校友会成立大会'];
      if(roomNames.some(n=>ride.S.getObjectByName(n)))throw Error('Indoor geometry on the forecourt');
      recreation([[265.5,-373.95,'sports'],[267.2,-373.95,'sports']]);
      for(let j=0;j<14;j++)tick(.05);
      render();
      if(R.info.render.triangles>100000||R.getContext().getError())
        throw Error('Looking in through the open gym doors '+[R.info.render.triangles,...ride.cam.position.toArray()]);
      recreation([[271.83,-373.95,'sports'],[271.83,-378.6,'fitness'],
        [278.44,-378.6,'fitness'],[278.44,-378.84,'fitness']]);
      visited.push('fitness');
      render();
      if(R.info.render.triangles>60000||R.getContext().getError())throw Error('Weight room render');
      recreation([[278.44,-378.6,'fitness'],[271.83,-378.6,'fitness'],[271.83,-373.95,'sports'],
        [285.1,-373.95,'sports'],[285.1,-379.2,'sports']]);
      // Take all six flights. The same x/z leads to different rooms
      // on 1F and 4F, so the route must preserve each landing height.
      const stairs=[[285.1,-379.2],[285.1,-391.77],[273.48,-391.77]];
      for(let i=0;i<3;i++)stairs.push([273.48,-393.15],[267.62,-393.15],[267.62,-390.39],[273.48,-390.39]);
      stairs.push([273.48,-391.77]);
      const aisle=stairs.map(([x,z])=>[x,z,'sports']);
      const ground=b.y;
      recreation(aisle);
      if(Math.abs(b.y-ground-10.2)>.04)throw Error('Fourth floor '+b.y);
      recreation([[297,-391.77,'hall'],[315,-391.77,'hall']],true);
      visited.push('hall');render();
      if(R.info.render.triangles>58500||R.getContext().getError())throw Error('Upstairs court render '+[...ride.cam.position.toArray(),R.info.render.triangles,R.info.render.calls]);
      if(roomNames.some(n=>ride.S.getObjectByName(n)))throw Error('First-floor rooms retained upstairs');
      recreation([[276,-391.77,'hall'],...aisle.reverse()],true);
      if(Math.abs(b.y-ground)>.04||ride.S.getObjectByName('Badminton · 四楼羽毛球馆'))throw Error('Court return '+b.y);
      recreation([[296.7,-379.2,'arena'],[309.2,-373.95,'arena']]);
      visited.push('arena');render();
      if(R.info.render.triangles>54000||R.getContext().getError())throw Error('Court render '+[R.info.render.triangles,R.info.render.calls,...ride.cam.position.toArray()]);
      // Pass through both camera positions on foot, crossing in front
      // of the audience before heading back through the other door.
      recreation([[315.2,-373.95,'stage'],[320.3,-374.61,'stage'],[325,-374.61,'stage']]);
      render();
      if(R.info.render.triangles>72000||R.getContext().getError())throw Error('Assembly render '+R.info.render.triangles);
      recreation([[325,-366.342,'stage'],[314.617,-366.342,'stage'],[309.2,-366.342,'arena'],
        [302.7,-368.7,'arena'],[285.1,-368.7,'sports']]);
      const concert=[[285.1,-363.7],[285.1,-352.46],[282.6,-352.46],[282.67,-358.5],[280.65,-358.5]].map(([x,z])=>[x,z,'stage']);
      recreation(concert);
      visited.push('stage');render();
      if(Math.abs(b.y-ground-.493)>.03||R.info.render.triangles>38000||R.getContext().getError())throw Error('Concert deck');
      recreation([...concert.reverse(),[285.1,-373.95,'sports'],
        [275.61,-373.95,'sports'],[275.61,-369,'dance'],[272,-359,'dance']]);
      visited.push('dance');
      b.h=0;
      for(let j=0;j<21;j++)tick(.05);
      render();
      if(R.info.render.triangles>54000||R.getContext().getError())throw Error('Studio render');
      recreation([[275.61,-369,'dance'],[275.61,-373.95,'sports'],[262.61,-373.95],
        [262.61,-382.61],[261.49,-382.61],[261.49,-393.43],[259.12,-393.43],[259.12,-373.95]]);
      // Continue the Gate 5 walk around the hall to the southeast
      // ramp. All four stairs are above the garage, even at x < 258.5.
      const fieldRoute=[[254.67,-373.95],[254.67,-400.5],[260.52,-399.03],
        [337.55,-399.03],[337.55,-396.8],[352.5,-396.8],[352.5,-410],
        [350.35,-410],[350.35,-426],[263,-426],[258.43,-426],[258.43,-491.5]];
      recreation(fieldRoute,true);
      for(let j=0;j<8;j++)tick(.05);
      const trackY=b.y;
      recreation([[254.6,-491.5],[258.43,-491.5]],true);
      for(const [stair,end] of [[-462,-434.2],[-524,-547.8]]){
        const mid=(stair+end)/2;
        recreation([[258.43,stair],[254.112,stair],[254.112,mid]],true);
        b.h=Math.PI/2;
        for(let j=0;j<10;j++)tick(.05);
        render();
        if(Math.abs(b.y-trackY-1.905)>.015||ride.cam.position.x<253.82||
          !/West stands|田径场西看台/.test($('street').textContent)||R.getContext().getError())
          throw Error('West stand top row '+[b.x,b.y,b.z,...ride.cam.position.toArray()]);
        recreation([[254.112,end],[255.475,end],[255.475,mid]],true);
        if(Math.abs(b.y-trackY-1.165)>.02)throw Error('Third row '+b.y);
        recreation([[255.475,end],[258.43,end],[258.43,-491.5]],true);
      }
      recreation([...fieldRoute.reverse(),[254.67,-307.75],[258.125,-307.75],
        [258.125,-303.23],[247.1,-303.23],[247.1,-298.8],[233.51,-298.8]],true);
      if(ride.R!==R||ride.interior||location.hash!==gymHash)throw Error('Return from west stands');
      // Keep the same estate walker from the lobby to the lift, then
      // back via the library and the west end of each studio gallery.
      start('international');
      const scene=ride.S;
      let walkHash=location.hash;
      function across(x,z,id,lift=false){
        key.w=key.shift=1;
        let changed=false;
        halt();
        for(let i=0;i<460;i++){
          const len=Math.hypot(x-b.x,z-b.z);
          if(len<.002)break;
          const px=b.x,py=b.y,pz=b.z;
          b.h=Math.atan2(x-px,pz-z);
          tick(Math.min(.035,len/sprint));
          if(walker.parent!==scene||ride.S!==scene||ride.R!==R||location.hash!==walkHash)
            throw Error('School walk interrupted '+[b.x,b.y,b.z,location.hash]);
          if(lift&&Math.abs(b.y-py)>13){changed=true;break}
          if(Math.hypot(b.x-px,b.z-pz)>.26||Math.abs(b.y-py)>.21)
            throw Error('School jump '+[px,py,pz,b.x,b.y,b.z]);
        }
        key.w=key.shift=0;halt();
        for(let i=0;i<6;i++)tick(.05);
        if((lift?!changed:Math.hypot(x-b.x,z-b.z)>.02)||ride.interior!==id)
          throw Error('School route '+[x,z,id,b.x,b.y,b.z,ride.interior]);
      }
      function internationalRoom(x,z,id,i){
        across(x,z,id);
        render();
        if(Math.abs(b.y-base-i*3.6)>.05||R.getContext().getError())throw Error('Floor or render '+[id,i,b.y]);
        visited.push(id);
      }
      across(304.5,-329.26);
      across(304.5,-331.6,'well');across(301.4,-331.6,'well');
      across(301.4,-335,'well');across(301.4,-339.32,'well');
      internationalRoom(301.4,-343.01,'well',0);
      // The call panel between the cars should never change floors.
      across(289.27,-343.01,'well');
      across(290.3,-343.01,'well');
      for(const [i,z] of [[4,-342.21],[0,-342.21],[4,-343.79]]){
        across(290.3,z,'well');
        across(289.27,z,'well',true);
        if(Math.hypot(b.x-290.3,b.z-z,b.y-base-3.6*i)>.05||Math.sin(b.h)<.98)
          throw Error('Lift landing '+[b.x,b.y,b.z,b.h]);
        dispatchEvent(new KeyboardEvent('keydown',{key:'p'}));tick(.016);
        const lens=ride.cam.position;
        if(Math.hypot(b.x-lens.x,b.z-lens.z)>.1||Math.abs(lens.y-b.y-1.62)>.15)
          throw Error('Lift camera '+lens.toArray());
        $('lensClose').click();tick(.016);
        across(291.28,-343.01,'well');
      }
      // Follow the fifth-floor locker gallery past both pots. Return
      // beside the lockers to the library opening without changing scenes.
      across(313.31,-343.01,'well');
      render();
      if(Math.abs(b.y-base-14.4)>.05||R.getContext().getError())throw Error('Locker gallery');
      across(315.84,-343.01,'well');
      across(315.84,-342.46,'well');
      across(291.28,-342.46,'well');
      across(291.28,-338);across(291.28,-334.25);
      internationalRoom(284.3,-334.25,'shelves',4);
      across(291.28,-334.25);across(291.28,-329.26);
      for(let i=3;i>=0;i--){
        across(330.1,-329.26);across(330.1,-327.98);
        across(320.9,-327.98);across(320.9,-329.26);
        if(Math.abs(b.y-base-i*3.6)>.05)throw Error('West gallery return '+[i,b.y]);
        if(!i)break;
        const z=i===3?-329.72:-329.25;
        across(291.4,z);
        internationalRoom(286,z,['maker','art','drama'][i-1],i);
        across(291.4,z);
      }
      across(304.5,-329.26);across(304.5,-312.34);
      // Approach the ball from the same walkway as the low film view.
      start('kick');
      const ball=ride.S.getObjectByName('Football · CA 2018');
      const before=ball.position.clone();
      move('w',2.8);render();
      if(ball.position.z-before.z<1||ride.interior||R.getContext().getError())
        throw Error('Kick '+[...ball.position.toArray(),b.x,b.z]);
      start('kick');
      if(ball.position.distanceTo(before)>.001)throw Error('Kickoff reset');
      // Follow the actual aisles and retrace them past the opened leaves.
      // The campus bookmark and the estate walker must survive each trip.
      for(const [site,id,route] of [
        ['admin','theatre',[[348.205,-153.28],[348.205,-141.72]]],
        ['dorms','boarding',[[301.134,42.5],[301.134,44.46]]],
        ['eastdorm','cafeteria',[[347.88,46],[347.88,54.66]]]
      ]){
        // From the boarding room, walk across the oval to the opposite
        // portico without opening the directory or changing the bookmark.
        if(site==='eastdorm')across(331.5,46);
        else {start(site);walkHash=location.hash}
        const from=[b.x,b.z],y=b.y;
        for(const pt of route)across(...pt,id);
        render();
        if(R.getContext().getError()||Math.abs(b.y-y-(id==='theatre'?2.41:.31))>.04)
          throw Error('South floor '+[id,y,b.y]);
        visited.push(id);
        for(const pt of route.slice(0,-1).reverse())across(...pt,id);
        across(...from);render();
        if(Math.abs(y-b.y)>.028||R.getContext().getError())throw Error('South exit '+[site,y,b.y]);
      }
      // Visit Photos 3 and 1 from Photo 2 without reopening the directory.
      // Cross the pair of internal survey seams in the dorm in both directions.
      start('dormpath');walkHash=location.hash;
      const pink=[b.x,b.z],pinkY=b.y;
      const passage=[[272.7,-14.56],[272.7,6.4],[272.7,21.53],[281.15,21.53],[291.89,21.53]];
      const arcade=[[268.56,-14.56],[268.56,-15.52],[269.44,-18.32],
        [271.365,-21.12],[273.29,-23.92],[274.17,-26.72],[274.17,-53],
        [273.92,-57.3],[274.17,-90],[274.17,-122.21]];
      for(const route of [passage,arcade]){
        for(const pt of [...route,...route.slice(0,-1).reverse(),pink]){
          across(...pt);
          if(pt[1]===6.4||pt[1]===-57.3||pt===route.at(-1)){
            render();
            if(R.getContext().getError())throw Error('West campus '+pt);
          }
        }
        if(Math.abs(pinkY-b.y)>.01)throw Error('Pink path return');
      }
      // Continue east from Photo 2. Go under the south classroom bridge,
      // circle the slides and return to the oval past the easels.
      for(const pt of [[320.96,-14.56],[320.96,-1.6],[352,-1.6],[352,6],[352,-9.4],
        [362.45,-9.4],[362.45,-25],[362.45,-34.75],[362.45,-51.35],[346.5,-51.35],
        [346.5,-35.1],[362.45,-35.1],[362.45,1],[352,1],[352,-1.6],[320.96,-1.6],
        [320.96,21.97],[323.28,21.98],[325,24.89],[325,29.8],[318.25,33.99],
        [318.25,42.5],[301.134,42.5,'boarding'],[301.134,44.46,'boarding'],
        [301.134,42.5,'boarding'],[319.2,42.5],[331.5,46],[347.88,46,'cafeteria'],
        [347.88,54.66,'cafeteria'],[347.88,46,'cafeteria'],[331.5,46]]){
        across(...pt);
        if([-25,-34.75,1,24.89,44.46,54.66].includes(pt[1])){
          render();
          if(R.getContext().getError())throw Error('Rear campus '+pt);
        }
      }
      // Follow the CA opening at walking height. Pass the mast on one
      // side on the way into the theatre and on the other on the way out.
      start('facade','xueyuan');walkHash=location.hash;
      const streetY=b.y;
      const gatePath=[[246.7,-154.43],[252.06,-154.39],[259.35,-153.9]];
      for(const pt of gatePath)across(...pt);
      for(const pt of [[264.36,-154.46],[268.08,-154.48],[277.75,-152.45],
        [307.65,-152.45],[322.65,-153.28],[340.65,-153.28]])across(...pt);
      across(348.205,-153.28,'theatre');across(348.205,-141.72,'theatre');
      across(348.205,-153.28,'theatre');across(338.5,-153.28);
      // Round the north end of the pierced pool wall. Go up the south
      // stairs, cross the back landing, step out along row eight, then
      // descend the north aisle and return to Gate 1 on the same walk.
      const poolApproach=[[337.25,-153.28],[337.25,-190],[339.2,-190],
        [339.2,-233],[339.2,-267.45],[373.55,-267.45],[373.55,-247.5]];
      for(const pt of poolApproach)across(...pt);
      const deckY=b.y;
      across(373.55,-225.5);across(385.15,-225.5);across(385.15,-236.5);
      b.h=-Math.PI/2;
      for(let j=0;j<12;j++)tick(.05);
      render();
      if(Math.abs(b.y-deckY-5.596)>.025||ride.cam.position.y<b.y+2||
        !/Pool grandstand|泳池看台/.test($('street').textContent)||R.getContext().getError())
        throw Error('Top of pool stand '+[b.x,b.y,b.z,$('street').textContent]);
      across(385.15,-247.5);across(380.175,-247.5);across(380.175,-236.5);
      if(Math.abs(b.y-deckY-3.006)>.025)throw Error('Middle of pool stand '+b.y);
      across(380.175,-247.5);
      for(const pt of poolApproach.reverse())across(...pt);
      for(const pt of [[318.5,-153.28],[304.4,-152.45],[277.75,-152.45],[267.96,-152.46]])across(...pt);
      for(const pt of gatePath.reverse())across(...pt);
      across(232.9,-155.4);
      if(Math.abs(b.y-streetY)>.02)throw Error('Gate 1 return '+[streetY,b.y]);
      // Keep the walker on one floor from the lower classroom through
      // three side rooms, back to the passage and out to the yard.
      start('lower');
      const lowerHash=location.hash;
      move('w',29.33);
      for(const [z,u,id] of [[-112.77,-4.57,'clinic'],[-105.1,9,'library'],[-99.57,-4.31,'music']]){
        b.h=Math.PI;
        move('w',z-b.z);
        b.h=Math.sign(u)*Math.PI/2;
        const y=b.y;
        move('w',Math.abs(u));render();
        if(ride.interior!==id||R.getContext().getError()||R.info.render.triangles>60000||
          Math.hypot(b.x-307.65-u,b.z-z,b.y-y)>.01||walker.parent!==ride.S)
          throw Error('Lower room '+[id,ride.interior,b.x,b.y,b.z,R.info.render.triangles]);
        visited.push(id);
        move('s',Math.abs(u));
        if(ride.interior||Math.hypot(b.x-307.65,b.z-z,b.y-y)>.01||location.hash!==lowerHash)
          throw Error('Lower hall '+[id,b.x,b.y,b.z,location.hash]);
      }
      function lowerTo(x,z,id){
        key.w=key.shift=1;
        halt();
        for(let i=0;i<256;i++){
          const d=Math.hypot(x-b.x,z-b.z);
          if(d<.004)break;
          const px=b.x,pz=b.z,h=b.y;
          b.h=Math.atan2(x-px,pz-z);
          tick(Math.min(.05,d/sprint));
          if(Math.hypot(b.x-px,b.z-pz)>.37||Math.abs(b.y-h)>.2||walker.parent!==ride.S)
            throw Error('Courtyard jump '+[b.x,b.y,b.z]);
        }
        key.w=key.shift=0;halt();
        if(Math.hypot(x-b.x,z-b.z)>.018||ride.interior!==id||location.hash!==lowerHash)
          throw Error('Lower Elementary '+[x,z,id,b.x,b.y,b.z,ride.interior,location.hash]);
      }
      function viewLower(id){
        render();
        if(R.getContext().getError()||R.info.render.triangles>75000)throw Error(id+' render '+R.info.render.triangles);
        visited.push(id);
      }
      lowerTo(307.65,-97.3);
      for(const [h,name] of [[Math.PI,'Lower Elementary galleries'],[Math.PI/2,'Courtyard garden']]){
        b.h=h;tick(.05);tick(.05);tick(.05);
        if($('street').textContent!=='Reading Month gallery'||!$('zone').textContent.startsWith('Ahead · '+name))
          throw Error('Reading Month junction '+[$('street').textContent,$('zone').textContent]);
      }
      lowerTo(326.5,-97.3);lowerTo(326.5,-82.8,'garden');viewLower('garden');
      lowerTo(326.5,-97.3);lowerTo(307.65,-97.3);
      lowerTo(307.65,-91.05,'atrium');viewLower('atrium');
      const courtFloor=b.y;
      lowerTo(295.77,-91.05,'atrium');
      const flight=[[295.77,-94.51],[295.77,-96.18],[294.10,-96.18],[294.10,-101.4],
        [295.60,-101.4],[295.60,-96.18],[295.77,-96.18],[295.77,-94.51],[295.77,-91.05]];
      for(const n of [1,2,1,0]){
        for(const [x,z] of n>0&&b.y<courtFloor+3.6*n-.5?flight:flight.slice().reverse())lowerTo(x,z,'atrium');
        if(Math.abs(b.y-courtFloor-3.6*n)>.04)throw Error('Gallery '+n+' height '+b.y);
        render();
        if(R.getContext().getError())throw Error('Gallery '+n+' render');
      }
      lowerTo(307.65,-91.05,'atrium');lowerTo(307.2,-80.84,'atrium');
      lowerTo(307.2,-71.92);lowerTo(307.2,-56.4,'gym');viewLower('gym');
      lowerTo(307.2,-78.3,'atrium');lowerTo(307.65,-90,'atrium');
      lowerTo(307.65,-115);
      b.h=0;move('w',16);
      if(b.z> -130.97||ride.interior||location.hash!==lowerHash)throw Error('Courtyard return to lawn');
      // Upper Elementary is one walk. Use the outdoor controls for all
      // four doors, the calligraphy exhibition passages and the return.
      start('upper');
      const readingHash=location.hash;
      function reading(u,v,id='upper'){
        const x=307.65+u,z=-188.04+v;
        key.w=key.shift=1;
        halt();
        for(let i=0;i<250;i++){
          const dist=Math.hypot(x-b.x,z-b.z);
          if(dist<.004)break;
          const a=b.x,c=b.z,feet=b.y;
          b.h=Math.atan2(x-a,c-z);
          tick(Math.min(.05,dist/sprint));
          if(Math.hypot(b.x-a,b.z-c)>.37||Math.abs(b.y-feet)>.19||walker.parent!==ride.S)throw Error('Reading hall jump');
        }
        key.w=key.shift=0;halt();
        if(Math.hypot(x-b.x,z-b.z)>.015||(ride.interior||'out')!==id||location.hash!==readingHash)
          throw Error('Upper Elementary '+[u,v,b.x,b.z,ride.interior,id,location.hash]);
      }
      function visit(u,v,id){
        reading(u,v,id);
        visited.push(id);
        render();
        if(R.info.render.triangles>66000||R.getContext().getError())throw Error(id+' render '+R.info.render.triangles);
      }
      reading(0,-6.91);reading(9.73,-6.91);visit(9.73,-13.58,'robotics');
      reading(9.73,-6.91);reading(20,-6.91);visit(20,-25.22,'calligraphy');
      const inkPath=[[20,-29.43],[18.13,-29.43],[18.13,-30.685],[9.16,-30.685],[9.16,-29.67],
        [6,-29.67],[2.69,-29.67],[2.69,-26.52],[-8,-26.52]];
      for(const [x,z] of [...inkPath,...inkPath.reverse()])reading(x,z,'calligraphy');
      reading(20,-6.91);reading(-9,-6.91);visit(-9,-20.27,'stacks');
      reading(-9,-6.91);reading(-20.24,-6.91);reading(-20.24,-10.51,'computers');
      reading(-20.6,-11.04,'computers');visit(-20.6,-15.16,'computers');
      reading(-20.6,-11.04,'computers');reading(-20.24,-10.1);reading(-20.24,-6.91);
      reading(0,-6.91);reading(0,1.5,'out');
      return visited;
    },{walk,sprint});
    assert.equal(visits.length,29);
    for(const id of ['lab','science','secondary','dining','ca'])assert.ok(visits.includes(id),id);
    await p.keyboard.press('v');await tick(4,true);
    assert.equal(await p.evaluate(()=>ride.mode),'air');
    // From the sports hall on 学院路, turn through the north arm of
    // the drive. Walk back the same way without changing scenes.
    const route=await p.evaluate(sprint=>{
      const {player:b,tick,key,hop,render,R}=ride;
      // Fix the street geometry test independently of randomly arriving
      // cars. The route crosses both live traffic lanes in the game.
      ride.veh.length=0;
      hop(237.79,-393.3,Math.PI);
      const origin=[b.x,b.z],points=[[237.65,-180.3],[257.3,-180],[264.7,-178.8],
        [270.3,-174.9],[275.4,-169.6],[278.1,-162.9],[278,-152.45],[295,-152.45],
        [298,-145],[307.65,-142.1],[307.65,-120.3]];
      const start=b.dist;
      key.w=key.shift=1;
      for(const [X,Z] of [...points,...points.slice(0,-1).reverse(),origin]){
        let i=0;
        key.w=key.shift=0;tick(.35);key.w=key.shift=1;
        while(Math.hypot(b.x-X,b.z-Z)>.12){
          if(++i>1480)throw Error('Blocked near '+[b.x,b.z]+' heading to '+[X,Z]);
          b.h=Math.atan2(X-b.x,b.z-Z);
          tick(Math.min(.05,Math.hypot(b.x-X,b.z-Z)/sprint));
        }
      }
      key.w=key.shift=0;tick(.05);render();
      return {metres:b.dist-start,error:R.getContext().getError()};
    },sprint);
    assert.ok(route.metres>650&&route.metres<670);
    assert.equal(route.error,0);
    assert.deepEqual(errors,[]);
    console.log(apple?'WebKit':quality,stops.length,'outdoor starts and',rooms.length,'rooms, both gates, 15 Open Day classrooms, Gate 1 to theatre and pool stand and back, photos 1–3 on foot, dormitory garden crossing, Lower galleries, garden and gym, Upper Elementary wings, International, Secondary, Recreation Center and athletics stands and return passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
