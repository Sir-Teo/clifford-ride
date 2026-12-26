// Probe the game's actual street shader in a scene with no ambient light.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

async function test(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))});
    await page.route('**/beams.html',route=>route.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await page.goto(new URL('beams.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const results=await page.evaluate(async()=>{
      const T=await import('./lib/three.module.min.js');
      const {streetLighting}=await import('./street-lighting.js');
      const {lampDimensions}=await import('./traffic-lighting.js');
      const {loadCars}=await import('./assets.js');
      const models=await loadCars();
      const dims=models.cars.map(([g])=>lampDimensions(g));
      const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true});
      renderer.setSize(640,640);
      const scene=new T.Scene(),cam=new T.OrthographicCamera(-40,40,40,-40,.1,60);
      cam.position.y=50;cam.up.set(0,0,-1);cam.lookAt(0,0,0);
      const mats={};
      for(const name of ['road','lane','pave','kerb','paint','iron','crack','tactile']){
        mats[name]=new T.MeshStandardMaterial({color:0x777777});
      }
      const field=streetLighting([],[-40,40,-40,40],()=>0,mats,[]);
      const plane=new T.Mesh(new T.PlaneGeometry(80,80).rotateX(-Math.PI/2),mats.road);
      scene.add(plane);
      const gl=renderer.getContext();
      function sample({h=0,braking=0,level=1,bus=false,mat='road',obstacle=false}={}){
        const fleet=[{x:0,z:0,h,r:{},k:0,bus,braking}];
        if(obstacle)fleet.push({x:0,z:10,r:{},h:Math.PI});
        field.setLevel(level);
        field.traffic(fleet,0,0,level,dims);
        plane.material=mats[mat];
        renderer.render(scene,cam);
        const pixel=(x,z)=>{
          const c=new Uint8Array(4);
          gl.readPixels(Math.floor(320+x*8),Math.floor(320-z*8),1,1,gl.RGBA,gl.UNSIGNED_BYTE,c);
          return [...c].slice(0,3);
        };
        return {centre:pixel(0,0),front:pixel(0,7),side:pixel(7,0),rear:pixel(.7,-3.5),
          near:pixel(0,4.5),far:pixel(0,21),edge:pixel(0,38),after:pixel(0,17),calls:renderer.info.render.calls};
      }
      return {dims,night:sample(),day:sample({level:0}),brake:sample({braking:1}),
        dusk:sample({level:.35}),bus:sample({bus:true}),east:sample({h:Math.PI/2}),
        paint:sample({mat:'paint'}),queue:sample({obstacle:true})};
    });
    assert.deepEqual(errors,[]);
    const {dims,night,day,brake,dusk,bus,east,paint,queue}=results;
    assert.equal(dims.length,8);
    for(const d of dims)assert(d.nose>1.8&&d.tail<2.6&&d.offset>.33&&d.offset<1,d);
    const black=[0,0,0];
    for(const p of [night.centre,night.side,night.edge,day.front,day.rear,east.front,bus.near,queue.after])assert.deepEqual(p,black);
    assert.equal(night.calls,1);
    assert.deepEqual(night.front,paint.front);
    assert(night.front[0]>night.far[0] && night.far[0]>0);
    assert(night.front[0]>dusk.front[0] && dusk.front[0]>0);
    assert(brake.rear[0]>night.rear[0] && brake.rear[0]>brake.rear[1]*3);
    assert.deepEqual(brake.front,night.front);
    assert(east.side[0]>0 && night.near[0]>0 && bus.front[0]>0);
    console.log(JSON.stringify(results,null,1));
  }finally{await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1});
