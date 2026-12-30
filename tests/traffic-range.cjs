// Compare both passes without advancing simulation, even when the last
// car is behind the observer or only its shadow enters the frame.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');

async function run(){
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8793/');
  assert(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
  const phone=!!process.env.WEBKIT,ground=process.env.RANGE==='ground',markings=process.env.RANGE==='markings';
  const rest=process.env.RANGE==='rest',cover=process.env.RANGE==='cover';
  const crowd=process.env.RANGE==='crowd',produce=process.env.RANGE==='produce';
  const facades=process.env.RANGE==='facades';
  const screens=facades||process.env.RANGE==='screens',leaves=process.env.RANGE==='leaves';
  const casters=process.env.RANGE==='casters';
  const browser=await (phone?webkit:chromium).launch(phone?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
  });
  try{
    const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1032,height:632},
      hasTouch:phone,isMobile:phone,reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
      let seed=66;
      Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    });
    if(casters)await page.route('**/instance-view.js',async r=>{
      const response=await r.fetch(),source=await response.text();
      const body=source.replace('mesh.count=shadowCount()','mesh.count=window.unlimited?combined:shadowCount()');
      assert.notEqual(body,source);
      await r.fulfill({response,body});
    });
    else if(cover)await page.route('**/ground-cover.js',async r=>{
      const response=await r.fetch(),source=await response.text();
      const body=source.replace('function draw(view){','function draw(view){if(window.unlimited)view=null;');
      assert.notEqual(body,source);
      await r.fulfill({response,body});
    });
    else if(rest)await page.route('**/static-range.js',async r=>{
      const response=await r.fetch(),source=await response.text();
      const body=source.replace('if(selected===revision&&previousLimit===distance)return;',
        'if(!window.unlimited&&selected===revision&&previousLimit===distance){window.reused++;return}');
      assert.notEqual(body,source);
      await r.fulfill({response,body});
    });
    else if(facades)await page.route('**/wall-view.js',async r=>{
      const response=await r.fetch(),source=await response.text();
      const body=source.replace('  addRidge(scene,camera,near,candidates);',
        '  if(window.unlimited)candidates.length=Math.min(14,candidates.length);addRidge(scene,camera,near,candidates);')
        .replace('  indexWalls(state,eye);','  if(!window.unlimited)indexWalls(state,eye);');
      assert.notEqual(body,source);
      await r.fulfill({response,body});
    });
    else if(screens)await page.route('**/app.js',async r=>{
      const response=await r.fetch(),source=await response.text();
      const body=source.replace('  streetView.update(', '  streetView.reset();streetView.update(')
        .replace('const walls=wallView(', 'const walls=window.unlimited?null:wallView(');
      assert.notEqual(body,source);
      await r.fulfill({response,body});
    });
    else if(crowd)await page.route('**/life.js',async r=>{
      const response=await r.fetch(),source=await response.text();
      const body=source.replaceAll('view.intersectsSphere(bounds)','(window.unlimited||view.intersectsSphere(bounds))');
      assert.notEqual(body,source);
      await r.fulfill({response,body});
    });
    else if(leaves)await page.route('**/static-range.js',async r=>{
      const response=await r.fetch(),source=await response.text();
      const body=source.replace('bindRange(mesh,bounds,parts,count,reach);',
        'bindRange(mesh,bounds,parts,count,reach,fineLeaves.has(name)?(compact?255:510):0);')
        .replace('count,reach=0){','count,reach=0,prior){')
        .replace('limit=reach*','limit=(window.unlimited&&prior||reach)*');
      assert.notEqual(body,source);
      await r.fulfill({response,body});
    });
    else if(ground||markings||produce)await page.route('**/static-range.js',async r=>{
      const response=await r.fetch();
      const source=await response.text();
      const target=produce?"name==='shopProduce'":"markings.has(name)";
      const body=produce||markings?source.replace('bindRange(mesh,bounds,parts,count,reach);',
        `bindRange(mesh,bounds,parts,count,reach,${target});`)
        .replace('count,reach=0){','count,reach=0,limited){')
        .replace('eye=reach&&','eye=!(limited&&window.unlimited)&&reach&&'):
        source.replace('eye=reach&&','eye=!window.unlimited&&reach&&');
      assert.notEqual(body,source);
      await r.fulfill({response,body});
    });
    else await page.route('**/instance-view.js',async r=>{
      const response=await r.fetch();
      const body=(await response.text()).replace('export function trafficRange(mesh){',
        'export function trafficRange(mesh){(window.trafficMeshes??=[]).push(mesh);')
        .replace('if(view&&!inView(view.planes,x,y,z,cut)', 'if(!window.unlimited&&view&&!inView(view.planes,x,y,z,cut)');
      await r.fulfill({response,body});
    });
    url.searchParams.set('quality',(ground||produce||screens&&!phone)?'full':phone?'compact':process.env.QUALITY||'compact');
    url.hash='campus/gardengate';
    await page.goto(url.href);
    await page.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:90000});
    if(screens)assert.equal(await page.evaluate(()=>ride.quality),phone?'compact':'full');
    let saved=0;
    const poses=facades?[
      [-173.65,-288.85,276,-5,59,1.82],[-498,70,142,0,66,1.7],[-1070,335,75,-2,69,1.7],
      [551,854,336,5,71,1.8],[277,872,2,-7,72,2.5],[411,371,180,0,68,1.6],
      [307.65,-135,0,2,67,1.68],[-338,-255,116,-3,65,1.9],
      [1241.4,232,270,-5,66,2.37],[928,-167.73,270,-6,66,2.37],
      [692,-85,89,-5,66,2.37],[833,-749,263,-6,66,2.37,2]
    ]:casters?[
      [238,-307,180,-10,54,3.55],[238,-195,180,-9,61,3.9],
      [-616,242,277,-8,54,3],[279,869,31,-8,61,1.84],
      [99,-393.7,270,-7,72,2.4],[-1115,654,245,-7,68,1.83],
      [478,-650,270,10,64,1.7],[-478,77,273,0,49,1.69],
      [237,-405,285,-4,65,1.8,1],[0,0,0,-63,65,440]
    ]:cover?[
      [-1115,654.1,65,-7,68,1.83],[-1115,654.1,245,-7,68,1.83],
      [-628,910,0,-4,68,2],[-478,77,273,0,49,1.69],[-1116.3,351.4,89,22,66,1.58],
      [380,-616.8,266,-9,68,2.5],[380,-616.8,266,-9,24,2.5],
      [277,872,2,-7,72,2.5],[277,872,180,0,72,2.5],[237,-405,285,-4,65,1.8],
      [-549,380.8,270,-3,65,1.75],[409,383,0,-2,70,2],[307.65,-135,0,2,67,1.68]
    ]:rest?[
      [-1115,654.1,65,-7,68,1.83],[-628,910,0,-4,68,2],[-1111,654,305,-9,77,1.9],
      [-640,-326,155,-4,66,2],[-1058,116,88,-5,67,2],[1140,265,90,-4,68,2],
      [380,-616.8,266,-9,68,2.5],[380,-616.8,266,-9,24,2.5],[0,0,0,-63,65,440]
    ]:leaves?[
      [380,-616.8,266,-9,68,2.5],[407,-893,102,-10,72,2.5],[345,-532,270,-5,66,1.9],
      [335,-516,270,-4,66,2.2],[340,-475,256,-4,68,2.5],[195,-674,180,-5,64,1.8],
      [185,-378,0,-5,70,2.8],[18,-550,87,-5,66,2],[315,-603,242,-6,66,3.6],
      [192,-395,105,-6,68,1.7],[380,-616.8,266,-9,24,2.5],[0,0,0,-63,65,440]
    ]:screens?[
      [-436,-96,90,2,65,1.75],[-302,-23,90,-3,66,1.7],[-703,116,327,-5,70,1.8],
      [1391,466,5,-5,72,1.75],[-603,495,128,-9,65,1.8],[259.2,-748.6,90,0,68,1.7],
      [-510,-687,261,-4,64,1.86],[-480,-670,267,0,24,2.1],[100,300,270,-21,66,203],
      [-518.018,-697.532,271.214,-15,61,1.62,2]
    ]:produce?[
      [74,-150.6,282,3,65,1.77],[814,246,1,-21,75,7],[-307,484,91,0,64,1.74],
      [-510,-687,261,-4,64,1.86],[-480,-670,267,0,24,2.1],[384,870.6,0,-5,67,2.45],
      [100,300,270,-21,66,203],[590,-897,41,30,71,1.7],
      [-518.018,-697.532,271.214,-15,61,1.62]
    ]:crowd?[
      [384,870.6,0,-5,67,2.45],[384,870.6,180,-5,67,2.45],
      [-293.83,-232.37,296,8,54,1.79],[395.82,-339.31,268.89,-1.6,37.65,1.21],
      [744,-615,299,4,66,2.2],[-549,380.8,270,-3,65,1.75],
      [237,-405,285,-4,65,1.8,1],[384,870.6,0,-5,67,2.45,1],
      [744,-615,299,4,66,2.2,2]
    ]:markings?[
      [277,872,2,-7,72,2.5],[277,872,180,0,72,2.5],[-338,-255,116,-3,65,1.9],
      [307.65,-135,0,2,67,1.68],[139,-68.3,90,-3,68,2.1],[409,383,0,-2,70,2],
      [99.8,-37.89,90,3,70,2.3],[416,221,270,-3,60,1.8],[111.6,-80,181,0,76,1.71],
      [100.5,-40,0,-6,67,1.7],[0,0,0,-63,65,440],[609.65,-897,0,2,67,1.78],[-478,77,273,0,49,1.69]
    ]:ground?[
      [277,872,2,-7,72,2.5],[-338,-255,116,-3,65,1.9],[-478,77,273,0,49,1.69],
      [-1116.3,351.4,89,22,66,1.58],[307.65,-135,0,2,67,1.68],[259.2,-748.6,90,0,68,1.7],
      [221,385,180,-7,70,3],[0,0,0,-63,65,440],[200,-832,178,4,67,1.8],
      [417.78,-907.48,175,12,55,2.25],[-310,91,163,-5,45,1.75],[547,151,210,5,61,2],
      [201,-459,120,0,68,2.35],[305,875,345,0,60,3],[279,885,354,-3,70,6],
      [214,0,185,2,65,2],[487,144,45,2,61,2],[-1106.68,354.7,113,31,47,1.21]
    ]:[[-398,-808,255,-6,73,2.15],[-445,-786,36,-6,72,2.1],[554,859,344,-4,64,2.06],
      [307.65,-135,0,2,67,1.68],[-1106.68,354.7,113,31,47,1.21],[590,-897,41,30,71,1.7]];
    for(const pose of poses){
      const stats=await page.evaluate(async({pose:[x,z,hdg,v,fov,h,time=0],crowd,screens,rest,cover,casters})=>{
        const W=await import('./world.js');
        const {cam,R,player}=ride,gl=R.getContext();
        if(crowd||screens||casters)ride.setTime(time);
        Object.assign(player,{x,z,h:hdg*Math.PI/180});
        for(let i=0;i<5;i++)ride.tick(.05);
        cam.position.set(x,W.ground(x,z)+h,z);
        cam.rotation.set(v*Math.PI/180,-hdg*Math.PI/180,0,'YXZ');
        if(h>=20)cam.near=h*.05;
        else cam.near=.1;
        cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
        const frame=(refresh=!rest)=>{
          R.shadowMap.needsUpdate=refresh;ride.render();
          const {calls,triangles}=R.info.render;
          const pixels=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
          gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
          return {calls,triangles,pixels};
        };
        // Repack at the fixed camera and simulation time before each
        // shadow refresh. Keep the whole population in the reference.
        const repack=()=>{if(crowd)ride.life.update(0,player.x,player.z,true,time===2?34:99,player,time===2)};
        const meshes=crowd?ride.S.children.filter(m=>
          m.geometry?.attributes.iTop||m.geometry?.attributes.iF):window.trafficMeshes||[];
        window.unlimited=true;
        // Disable restore hooks too. Without a matching selection they
        // would restore the previous pose's count during the reference.
        const hooks=meshes.map(({onBeforeRender,onBeforeShadow,onAfterRender,onAfterShadow})=>
          ({onBeforeRender,onBeforeShadow,onAfterRender,onAfterShadow}));
        const noop=()=>{};
        for(const m of meshes)m.onBeforeRender=m.onBeforeShadow=m.onAfterRender=m.onAfterShadow=noop;
        window.reused=0;
        repack();frame(true);
        const a=frame();
        meshes.forEach((m,i)=>Object.assign(m,hooks[i]));
        const tail=meshes.length?frame():a;
        window.unlimited=false;
        repack();
        if(cover){
          // Look through a narrower lens first. Reveal both sides of
          // the street without rebuilding the distance band in between.
          cam.fov=fov*.4;cam.updateProjectionMatrix();frame();
          cam.fov=fov;cam.updateProjectionMatrix();
        }
        const b=frame();
        let delta=0;
        for(let i=0;i<a.pixels.length;i++)
          if(a.pixels[i]!==b.pixels[i]||tail.pixels[i]!==b.pixels[i])delta++;
        return {reused:window.reused,before:a.triangles,previous:tail.triangles,after:b.triangles,calls:a.calls-b.calls,delta,gl:gl.getError()};
      },{pose,crowd,screens,rest,cover,casters});
      console.log(pose[0],stats);
      assert.equal(stats.gl,0);
      assert.equal(stats.delta,0);
      assert.ok(stats.previous>=stats.after);
      assert.ok(stats.calls>=0&&stats.before>=stats.after);
      if(rest){
        assert.equal(stats.before,stats.after);
        assert.equal(stats.calls,0);
        saved+=stats.reused;
      }else saved+=stats.before-stats.after;
    }
    assert.deepEqual(errors,[]);
    assert.ok(saved>0);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
