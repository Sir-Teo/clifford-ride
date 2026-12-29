// Render the four contact sheets used by the walk directory. Run against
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
    for(const section of ['grounds','indoors','xueyuan','showcase']){
      if(process.env.SECTION&&process.env.SECTION!==section)continue;
      const sheet=await p.evaluate(async section=>{
        const {campusStops}=await import('./campus-grounds.js');
        const {streetStops}=await import('./campus-street.js');
        const {schoolDirectory}=await import('./school-directory.js');
        const {schoolRooms}=await import('./school-tour.js');
        const {makeSchoolRoom}=await import('./school-room.js');
        const {PerspectiveCamera}=await import('./lib/three.module.min.js');
        const {floors,showcaseStops}=await import('./international-plan.js');
        const {classroomBuilder}=await import('./school-international.js');
        const ids=section==='showcase'?showcaseStops.map(s=>s.id):section==='indoors'?schoolDirectory.map(s=>s[0]):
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
          let room;
          if(section==='indoors'||section==='showcase'){
            // Use the first reference view for the guide. Walking in starts
            // closer to the threshold, with a player in front of the camera.
            let draw,view;
            if(section==='indoors'){
              [,,,draw,[view]]=schoolRooms[i];
              if(id==='arena'){
                const {makeAlumni}=await import('./school-stage.js');
                const {makeArena,apronOffset}=await import('./school-arena.js');
                draw=W=>{
                  makeAlumni(W);
                  W.turn(0,0);W.turn(0,-apronOffset);
                  makeArena(W);
                };
              }
            }else{
              const {storey}=showcaseStops[i];
              draw=classroomBuilder(storey,floors[storey].find(d=>String(d.no)===id));
              // Alternate sightlines down the central aisle and back
              // towards the teaching display. Close in on smaller exhibits.
              const angles={
                104:[-.2,1.62,7.7,12,-6,61],105:[.04,1.59,7.7,0,-6,60],
                108:[-.45,1.57,6.8,13,-9,64],201:[0,1.44,4.99,-48,-12,58],
                204:[0,1.49,4.92,38,-9,59],302:[0,1.45,1.46,180,-7,58],
                303:[-.36,1.37,4.86,-44,-12,55],
                405:[-1.213,1.777,1.744,208,-21,43],407:[0,1.65,8.51,0,-6,62],
                408:[-1.281,1.337,5.011,203,-14,47],
                503:[0,1.54,8.1,0,-5,60]
              };
              view=angles[id]??[0,1.57,1.51,180,-7,66];
            }
            const [x,y,z,a,b,fov]=view;
            room=makeSchoolRoom(draw,true,[]);
            const camera=new PerspectiveCamera(fov,16/9,.035,91);
            camera.position.set(x,y,z);
            camera.rotation.set(b*Math.PI/180,-a*Math.PI/180,0,'YXZ');
            ride.PO.renderRoom(room.scene,camera);
          }else{
            $('campusButton').click();$(section).click();
            document.querySelector('[data-site="'+id+'"]').click();
            ride.setTime(night.has(id)?2:sunset.has(id)?1:0);
            for(let n=0;n<30;n++)ride.tick(.05);
            avatar.visible=false;
            ride.render();
          }
          ctx.drawImage($('view'),i%5*w,Math.floor(i/5)*h,w,h);
          if(ride.R.getContext().getError())throw Error('WebGL error at '+id);
          if(room)room.dispose();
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
