// See docs/map-approaches.md. Each row is a stop index followed by steering
// targets [east, south] in metres. Only the initial placement uses a map jump.
const assert=require('node:assert/strict');
const {mkdirSync,writeFileSync}=require('node:fs');
const {join}=require('node:path');
const {chromium}=require('playwright');

const paths=[
  [0,[-121,438]],
  [1,[-247,-769],[-242.35,-764.3]],
  [2,[248,-154.72],[258,-153.94],[270,-152.45],[290,-152.45]],
  [3,[-154,-512]],
  [4,[278,741],[279,746],[276,765.7],[279,768.35],[283,768.35]],
  [5,[-38,511.4],[-41,508.7]],
  [6,[727,782.4],[733.1,796.7],[736.2,811],[736.9,827],[735.5,831]],
  // The old U-turn aimed through the uphill row of parked cars. Use
  // the downhill side to set up a walking-speed turn in the road.
  [7,[1402.16,277.99],[1402.09,274.56],[1396.41,272.58],[1390.67,269.78],[1381,262.5],[1319,197.8],[1309,197],[1307,206]],
  [8,[305,-607.7],[300.5,-609],[300.2,-616]],
  [9,[941,-291.2],[937,-294]],
  [10,[-688,-119],[-688,-60],[-699,-51],[-703,-40],[-699,-30],[-689,-24]],
  [11,[781,-969],[786,-973],[792,-974.5]],
  [12,[618,-815],[624,-808.5],[629,-808.5]],
  [13,[-308.6,-275.8],[-297.2,-271.6],[-288.7,-264.3],[-282.5,-254.4],[-280.5,-243],[-282.5,-231]],
  [14,[-299.95,468],[-301.3,452],[-303.6,436]],
  [15,[310,218.8],[314,222]],
  [16,[755.6,-910],[752,-904],[737,-904],[733.6,-912.5]],
  [17,[-607.2,-170]],
  // Keep to the right of the centre line while a car from the east
  // turns south off road 14, then cross behind it to the oval sign.
  [18,[-1100.4,477],[-1105,457],[-1107.25,439.25],[-1112.8,437.6]],
  // Come through the figures and follow the bend east of the hollow
  // trunk before joining the original brick walk.
  [19,[114.48,-502],[114.48,-496],[115.25,-490],[113.57,-484],[115.36,-478],
    [117.65,-469.61],[118.74,-461.07],[118.53,-448.25],[123.36,-435.93],[123.68,-428.6],
    [123.27,-416.73],[123.83,-405.26],[123.96,-395.15],[123.32,-390.46],[117.98,-380.91],[117.28,-376],[118.13,-370],[117.9,-358],
    [119.03,-352],[118.22,-346],[119.6,-340],[120.33,-334],[119.4,-326],[120.4,-323],[121.6,-320],[120.6,-317],[119.4,-314],[120.4,-311],[120.5,-305]],
  [12,[618,-740],[625,-735.5],[638,-740]],
  // Six Places choices use special 3D starts. Repeat from the original road.
  [3,[-128.1,-568]],
  [4,[236,752],[238,761],[246,762.5],[258,763.5],[269,766.7],[277,768.4],[283,768.4]],
  [11,[917,-930],[918,-921],[925,-922],[944,-929],[951,-927.4],[961,-922.53],[981,-915],[982,-899],[976,-897]],
  [12,[619,-812],[623,-808.5],[629,-808.5]],
  // Keep to the north side on Jinfu. Buses pass close to the centre.
  [17,[-496,-139],[-500,-132.1],[-604,-131.7],[-607.2,-135],[-607.2,-170]],
  [19,[136,-264],[133.6,-264.8],[132.8,-268.5],[130,-270],[125,-269.8],[122,-267.5],[121,-258]],
];
const roads=[17,613,192,8,621,667,19,241,568,703,20,449,614,68,85,679,439,649,20,626];
const redirects={3:'maingate',4:'lakewalk',11:'metrob',12:'club',17:'mingduentry',19:'parkride'};
assert.deepEqual(paths.map(([i])=>i),[...roads.keys(),12,...Object.keys(redirects).map(Number)]);

async function review(browser,quality){
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
  url.searchParams.set('quality',quality);
  const dir=process.env.RIDE_PROOF;
  if(dir)mkdirSync(dir,{recursive:true});
  const page=await browser.newPage({viewport:{width:820,height:466},reducedMotion:'reduce'});
  const errors=[],routes=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{
    if(m.type()==='error'&&/THREE|shader|WebGL/.test(m.text()))errors.push(m.text().slice(-320));
  });
  await page.addInitScript(()=>{
    const raf=window.requestAnimationFrame;
    window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
    let seed=66;
    Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  });
  await page.goto(url.href);
  await page.click('#startMap .qfStart');
  await page.waitForSelector('#startMap',{state:'detached',timeout:180000});
  await page.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:180000});
  assert.equal(await page.evaluate(()=>ride.quality),quality);
  for(const [k,[i,...way]] of paths.entries()){
    const lobby=k===roads.length,road=k>roads.length;
    const name=quality+'-'+(lobby?'lobby':road?'road':'pin')+String(i).padStart(2,'0');
    if(!road){
      await page.evaluate(async([i,start])=>{
        if(start)return ride.go('#'+start);
        const W=await import('./world.js'),{mapPlaces}=await import('./navigation.js');
        const {x,z}=mapPlaces(W.D,W.roads)[i];
        ride.land(x,z);
      },[i,redirects[i]]);
      assert.equal(new URL(page.url()).hash,redirects[i]?'#'+redirects[i]:'',name);
    }
    const {start,finish,plan,...result}=await page.evaluate(async ({i,way,road,save})=>{
      const W=await import('./world.js'),N=await import('./navigation.js');
      const {tick,player:b,R}=ride;
      const pin=N.mapPlaces(W.D,W.roads)[i];
      // Repeat the planner projection. The actual walker may be offset from
      // the road centre, including a small adjustment around parked cars.
      const index=N.roadIndex(W.roads),pose=index.landing(pin.x,pin.z);
      const n=index.nearRoad(pose.x,pose.z,N.rideable);
      // Taps on park paving stay there. Start this leg out on the road.
      if(road)ride.land(...i===19?[pose.x,pose.z]:[pin.x,pin.z]);
      for(let j=0;j<6;j++)tick(.05);
      const capture=()=>{
        ride.render();
        if(R.getContext().getError()||!R.info.render.calls)throw Error('Render failed at stop '+i);
        return save?R.domElement.toDataURL('image/jpeg',.88).split(',')[1]:null;
      };
      const course=[[b.x,b.z]],start=capture(),offset=Math.hypot(b.x-pose.x,b.z-pose.z);
      let length=0,u=b.x,v0=b.z;
      for(const [x,z] of way){length+=Math.hypot(x-u,z-v0);u=x;v0=z}
      let driven=0,held='',stage=0,turned=0,stalled=0,contact=null;
      const keys=next=>{
        for(const key of 'wasd')if(next.includes(key)!==held.includes(key))
          dispatchEvent(new KeyboardEvent(next.includes(key)?'keydown':'keyup',{key}));
        held=next;
      };
      for(let count=0;count<4600;count++){
        const {x,z,v}=b,[X,Z]=way[stage],d=Math.hypot(x-X,z-Z),last=stage===way.length-1;
        if(!last&&d<.3){stage++;turned=count;continue}
        if(last&&d<.35&&v<.28)break;
        // Aim the view down the next segment. W now follows the camera
        // and releasing it stops movement without a braking interval.
        b.h=Math.atan2(X-x,z-Z);
        // Let go early enough to stop on the mark.
        keys(last&&d<.1+v*.05+v*v/46?'':'w');
        tick(.05);driven+=Math.hypot(b.x-x,b.z-z);
        if(save&&count%3===0)course.push([b.x,b.z]);
        // Detect collision correction against walls, props and moving vehicles.
        // They take away speed on a straight stretch.
        if(held&&count>turned+8&&b.v<v-.02)contact=[x,z];
        if(count>10&&Math.abs(b.v)<.01)stalled++;else stalled=0;
        if(stalled>4||contact||driven>389)break;
      }
      keys('');
      const [x,z]=way.at(-1);
      let plan=null;
      if(save){
        course.push([b.x,b.z]);
        const {paintMap}=await import('./ride-charts.js');
        const canvas=document.createElement('canvas');
        canvas.style.cssText='position:fixed;left:-2000px;width:500px;height:350px';
        document.body.append(canvas);
        paintMap(canvas,W,{course});
        plan=canvas.toDataURL().split(',')[1];
        canvas.remove();
      }
      return {start,finish:capture(),plan,mode:ride.mode,label:pin.en,zh:pin.zh,projected:n.r.i,offset,
        driven,length,stage,contact,error:Math.hypot(b.x-x,b.z-z),speed:Math.abs(b.v)};
    },{i,way,road,save:!!dir});
    if(dir){
      routes.push({id:name.slice(quality.length+1),en:result.label,zh:result.zh,
        metres:+result.driven.toFixed(1),start:road?'':redirects[i]||''});
      writeFileSync(join(dir,name+'-map.png'),Buffer.from(plan,'base64'));
      writeFileSync(join(dir,name+'-start.jpg'),Buffer.from(start,'base64'));
      writeFileSync(join(dir,name+'-finish.jpg'),Buffer.from(finish,'base64'));
    }
    assert.deepEqual(errors,[]);
    const detail=name+' '+JSON.stringify(result);
    assert.equal(result.mode,'ride',detail);
    if(i===7)assert.match(await page.locator('#street').textContent(),/Tianhu|天湖居/,detail);
    assert.equal(result.projected,roads[i],detail);
    if(road||!redirects[i])assert.ok(result.offset<2.25,detail);
    assert.equal(result.contact,null,detail);
    assert.ok(result.stage===way.length-1&&result.error<.45&&result.speed<.28,detail);
    assert.ok(result.driven>12&&Math.abs(result.driven-result.length)<6,detail);
    console.log(name,result.label,result.driven.toFixed(1)+' m');
    await page.keyboard.press('v');
    await page.evaluate(()=>{for(let k=0;k<6;k++)ride.tick(.05)});
  }
  if(dir)writeFileSync(join(dir,quality+'.json'),JSON.stringify(routes));
  await page.close();
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    for(const mode of process.env.RIDE_QUALITY?[process.env.RIDE_QUALITY]:['compact','full'])
      await review(browser,mode);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
