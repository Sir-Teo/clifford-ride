// Serve one build at a time and compare the JSON logs at the same positions.
// Low-level draws are suppressed. This measures submitted work, never FPS.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

async function profile(browser,mobile) {
  const viewport=mobile?{width:390,height:844}:{width:1200,height:720};
  const page=await browser.newPage({
    viewport,hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce',deviceScaleFactor:1
  });
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>{
    const gl=WebGL2RenderingContext.prototype;
    for(const fn of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced'])gl[fn]=()=>{};
    const raf=window.requestAnimationFrame;
    window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn);
    let seed=66;
    Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  });
  await page.route('https://fonts.googleapis.com/**',r=>r.abort());
  await page.goto(new URL('#overview',process.env.RIDE_URL || 'http://127.0.0.1:8791/').href);
  await page.waitForFunction(()=>window.ride && !document.getElementById('load'),null,{timeout:180000});
  // The optional crowd is dressed after boot. Wait for the actual animated
  // meshes, including the two desktop models with prefixed filenames.
  const quality=await page.evaluate(()=>window.ride.quality);
  if(quality!=='compact'){
    await page.waitForFunction(n=>window.ride.S.children.filter(
      mesh=>mesh.geometry?.attributes?.iF).length>=n,mobile?6:13,{timeout:30000});
  }
  const positions=await page.evaluate(async ()=>{
    const {R,tick,render,bike}=window.ride;
    const positions=[],draw=R.renderBufferDirect.bind(R);
    let shadow=0;
    R.renderBufferDirect=function(...args){
      const before=R.info.render.triangles;
      const output=draw(...args);
      if(args[3].isMeshDepthMaterial)shadow+=R.info.render.triangles-before;
      return output;
    };
    function take(name){
      tick(.05);tick(.05);tick(.05);
      shadow=0;
      render();
      const {calls,triangles}=R.info.render;
      positions.push({name,calls,triangles,shadow,at:[bike.x,bike.z]});
    }
    take('Map');
    const W=await import('./world.js'),{mapPlaces}=await import('./navigation.js');
    const places=mapPlaces(W.D,W.roads);
    for(const name of ['Clifford Avenue','Main gate','Clifford School','Clifford Lake','Clifford Hospital',
      'Mall and towers','Metro, Line 22','Zone A villas','Lakeside towers']){
      if(window.ride.mode==='ride'){dispatchEvent(new KeyboardEvent('keydown',{key:'v'}));tick(.05);tick(.05)}
      const pin=places.find(p=>p.en.includes(name));
      window.ride.land(pin.x,pin.z);
      take(name);
    }
    return positions;
  });
  await page.close();
  assert.deepEqual(errors,[]);
  for(const p of positions)assert(p.triangles>0 && p.calls>0 && (p.name==='Map'||p.shadow>0));
  return {mobile,viewport,quality,positions};
}

(async()=>{
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']
  });
  try {
    const rows=[];
    for(const mobile of [true,false])rows.push(await profile(browser,mobile));
    console.log(JSON.stringify(rows,null,2));
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
