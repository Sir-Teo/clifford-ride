// Render each front wheel close up, including its shadow pass.
// The camera stays fixed while the driver advances and reverses by equal amounts.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
async function check(touch){
  const browser=await (touch?webkit:chromium).launch(touch?{}:{
    executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({hasTouch:touch,isMobile:touch});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,800))});
    const url=process.env.RIDE_URL||'http://127.0.0.1:8793/';
    await p.route(url,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body>'}));
    await p.goto(url);
    const rows=await p.evaluate(async()=>{
      const T=await import('./lib/three.module.min.js');
      const {gardenCar}=await import('./garden-cars.js');
      const {makePlayerCar}=await import('./player-car.js');
      const {carLow,tintPaint}=await import('./models.js');
      const S=new T.Scene(),sun=new T.DirectionalLight(0xfff4e8,3);
      sun.position.set(4,5,1);sun.castShadow=true;
      S.add(sun,new T.HemisphereLight(0xe5efff,0xbfb9b0,2));
      const moving=tintPaint(new T.MeshStandardMaterial({vertexColors:true}),true);
      const model=makePlayerCar({S,CARS:{cars:[[carLow().g]],moving}});
      model.root.visible=true;
      const R=new T.WebGLRenderer({preserveDrawingBuffer:true}),gl=R.getContext();
      R.setSize(220,220);R.shadowMap.enabled=true;
      const camera=new T.PerspectiveCamera(31,1,.1,8);
      function frame(travel,steer){
        model.update({x:0,y:0,z:0,h:Math.PI,travel,steer,dt:.05});
        R.render(S,camera);
        const pixels=new Uint8Array(220*220*4);
        gl.readPixels(0,0,220,220,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        return pixels;
      }
      const rows=[];
      for(const vehicle of ['lemonHatch','darkPickup','xueyuanVan','flatbed','roadster','saloon','green4x4','glc350','qx80','coveredPickup']){
        model.select({vehicle,body:gardenCar(vehicle)});
        const {half,front,radius}=model.axles;
        camera.position.set(half+4*radius,radius+.08,front+.24);
        camera.lookAt(half,radius,front);
        const a=frame(0,0),travel=.31*radius;
        const diff=b=>b.reduce((n,v,i)=>n+(Math.abs(v-a[i])>4),0);
        const roll=diff(frame(travel,0)),back=diff(frame(-travel,0)),steer=diff(frame(0,.13));
        rows.push({vehicle,roll,back,steer,error:gl.getError()});
      }
      return rows;
    });
    console.log(touch?'WebKit':'Chromium',rows);
    assert.deepEqual(errors,[]);
    for(const r of rows){
      assert.equal(r.error,0);
      assert.equal(r.back,0,r.vehicle);
      assert(r.roll>100&&r.steer>100,r.vehicle);
    }
  }finally{await browser.close()}
}
(async()=>{await check(false);await check(true)})().catch(e=>{console.error(e);process.exitCode=1});
