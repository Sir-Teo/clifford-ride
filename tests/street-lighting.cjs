// Check the ground shader with a synthetic unlit road and one real lamp.
// No nearby point lights, environment map or ambient light may mask the result.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))});
    await page.route('**/pool.html',route=>route.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await page.goto(new URL('pool.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const samples=await page.evaluate(async()=>{
      const T=await import('./lib/three.module.min.js');
      const {streetLighting}=await import('./street-lighting.js');
      const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true});
      renderer.setSize(256,256);
      const scene=new T.Scene(),cam=new T.OrthographicCamera(-16,16,16,-16,.1,50);
      cam.position.y=20;cam.up.set(0,0,-1);cam.lookAt(0,0,0);
      const mats={};
      for(const name of ['road','lane','pave','kerb','paint','iron','crack']){
        mats[name]=new T.MeshStandardMaterial({color:0x999999});
      }
      const lamp={x:-1.5,z:0,s:0};
      const field=streetLighting([lamp],[-16,16,-16,16],()=>0,mats,[]);
      scene.add(new T.Mesh(new T.PlaneGeometry(32,32).rotateX(-Math.PI/2),mats.road));
      const gl=renderer.getContext();
      return [0,.35,1,0].map(level=>{
        field.setLevel(level);
        renderer.render(scene,cam);
        return [0,4,11].map(distance=>{
          const rgba=new Uint8Array(4);
          gl.readPixels(128+distance*8,128,1,1,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
          return [...rgba].slice(0,3);
        });
      });
    });
    assert.deepEqual(errors,[]);
    const [day,dusk,night,again]=samples;
    assert.deepEqual(day,again);
    assert.deepEqual(day[0],[0,0,0]);
    assert.deepEqual(night[2],[0,0,0]);
    const [r,g,b]=night[0];
    assert(r>g&&g>b&&b>0);
    assert(r>night[1][0]&&night[1][0]>0);
    assert(r>dusk[0][0]&&dusk[0][0]>0);
    console.log('Day, dusk, night and morning',samples);
  }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
