// Start on foot in the hospital north lot. After entering the actual
// parked car only the game inputs change, including around the east bend.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const {writeFileSync}=require('node:fs');
const {join}=require('node:path');

(async()=>{
  const touch=!!process.env.WEBKIT,quality=touch?'compact':'full';
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  url.searchParams.set('quality',quality);
  url.hash='campus/gardengate';
  const browser=await (touch?webkit:chromium).launch(touch?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
  });
  try{
    const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1060,height:642},
      hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const next=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:next(f);
    });
    await p.goto(url.href);
    await p.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:120000});
    const {distance,roads,shots}=await p.evaluate(async({save,quality})=>{
      const W=await import('./world.js');
      const {driving,player,key,cam,R,tick,render}=ride;
      if(ride.quality!==quality||driving.active)throw Error('Expected pedestrian');
      ride.veh.length=0;
      const x=-385.94327,z=-804.77222,h=-.24141;
      Object.assign(player,{x:x+2.93*Math.sin(h),z:z-2.93*Math.cos(h),h,dist:0,y:W.ground(x,z)+.146});
      if(!driving.nearby(player)?.parked||!driving.enter(player,player,0))throw Error('Missing parked car');
      const {car}=driving,shots={},roads=[];
      if(Math.hypot(car.x-x,car.z-z)>.002||car.v!==0||car.k!==2)throw Error('Wrong parking bay');
      const path=[[-381.2,-811.8],[-357.2,-818.23],[-349,-821.85],[-251.25,-848.07],[-248.4,-832.9],
        // Keep 95 cm right of centre heading west on 600. The angled
        // bumpers project into the carriageway from the south side.
        [-249.1,-818.35],[-280.6,-818.15],[-279.15,-769.45],[-303.15,-769.05],[-302.85,-693.6],
        [-302.45,-630.6],[-302.35,-614.1],[-302.25,-591.5],[-355,-591.6]];
      const line=[];
      for(let i=1;i<path.length;i++){
        const [x,z]=path[i-1],[X,Z]=path[i],n=Math.ceil(Math.hypot(X-x,Z-z)*4);
        for(let k=0;k<n;k++)line.push([x+(X-x)*k/n,z+(Z-z)*k/n]);
      }
      // Pull forward from the bay, turning right. Then follow each
      // approach with a 4.25 m lookahead until reaching the through road.
      let m=0,distance=0;
      for(let i=0;i<3000;i++){
        let steer=+(i>=20&&i<66);
        if(i>=80){
          const d=j=>Math.hypot(line[j][0]-car.x,line[j][1]-car.z);
          while(m<line.length-1&&d(m+1)<d(m))m++;
          let j=m;
          while(j<line.length-1&&d(j)<4.25)j++;
          if(j===line.length-1)break;
          steer=Math.sin(Math.atan2(line[j][0]-car.x,car.z-line[j][1])-car.h)*2.11;
        }
        key.w=i<80?.16:.20;
        key.a=Math.max(0,-steer);key.d=Math.max(0,steer);
        const {x,z}=car;
        tick(.05);
        distance+=Math.hypot(car.x-x,car.z-z);
        if(!(car.v>0&&Math.hypot(player.x-car.x,player.z-car.z)<.001))throw Error('Stopped at '+[i,car.x,car.z]);
        const road=player.on?.r.i;
        if(i>=80&&roads.at(-1)!==road)roads.push(road);
        if(car.x< -258&&car.x> -272&&road===600&&Math.abs(car.z+818.25)>.25)
          throw Error('Lost clearance beside the angled bays on 600');
        if([30,116,810,970,1790,2470].includes(i)){
          render();
          const v=cam.position.clone().set(car.x,car.y+.82,car.z).project(cam);
          if(R.getContext().getError()||!(Math.hypot(v.x,v.y)<1&&Math.abs(v.z)<1))throw Error('Lost view at '+i);
          if(save)shots[i]=R.domElement.toDataURL('image/jpeg',.92).split(',')[1];
        }
      }
      if(!(car.x< -348&&car.x> -353&&Math.abs(car.z+591.6)<.2&&player.on?.r.i===67))
        throw Error('Missed through road '+[car.x,car.z,player.on?.r.i]);
      return {distance,roads,shots};
    },{quality,save:!!process.env.SHOTS});
    if(process.env.SHOTS)for(const [name,data] of Object.entries(shots))
      writeFileSync(join(process.env.SHOTS,quality+'-departure-'+name+'.jpg'),Buffer.from(data,'base64'));
    assert.deepEqual(errors,[]);
    for(const id of [601,600,603,613,612,67])assert(roads.includes(id),String(id));
    console.log(quality,{distance,roads});
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
