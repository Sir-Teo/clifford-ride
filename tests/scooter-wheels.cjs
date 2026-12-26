// Render moving and stationary instances in one draw, viewed from both sides.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage(),errors=[];
    page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Shader'))errors.push(m.text())});
    await page.route('**/scooter-wheels.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await page.goto(new URL('scooter-wheels.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const results=await page.evaluate(async()=>{
      const T=await import('./lib/three.module.min.js');
      const {loadCars}=await import('./assets.js');
      const {scooterLamps}=await import('./scooter-lamps.js');
      const {scooterWheels}=await import('./scooter-wheels.js');
      const {scoot,scootM}=await loadCars(),g=new T.BufferGeometry();
      for(const [key,a] of Object.entries(scoot[0].attributes))g.setAttribute(key,a);
      g.setIndex(scoot[0].index);
      const mesh=new T.InstancedMesh(g,scootM.clone(),2);
      for(let i=0;i<2;i++){
        mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(0,.04+1.35*i,0));
        mesh.setColorAt(i,new T.Color('#e9e9e6'));
      }
      const brake=scooterLamps(mesh),roll=scooterWheels(mesh);
      if(scoot[0].attributes.wheelHub||scoot[0].index===g.index)throw Error('Shared parked geometry');
      brake(0,true);
      const {front,rear,radius,frontLift,rearLift}=mesh.userData.axles;
      const scene=new T.Scene(),renderer=new T.WebGLRenderer({preserveDrawingBuffer:true});
      const scale=200,w=2*scale,h=2.7*scale;
      const cam=new T.OrthographicCamera(-1,1,2.7,0,.1,10);
      renderer.setSize(w,h);
      scene.add(mesh,new T.AmbientLight(0xffffff,2.5));
      const gl=renderer.getContext(),capture=()=>{
        renderer.render(scene,cam);
        if(renderer.info.render.calls!==1)throw Error('Unexpected draw count');
        const rgba=new Uint8Array(4*w*h);
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
        return rgba;
      };
      const results=[];
      for(const side of [-1,1]){
        cam.position.x=side*3;
        cam.lookAt(0,0,0);
        for(const mat of [null,mesh.customDepthMaterial]){
          scene.overrideMaterial=mat;
          roll(0,0);
          const before=capture();
          roll(0,.58*radius);
          const after=capture();
          let frontPixels=0,rearPixels=0,other=0;
          for(let i=0;i<after.length;i+=4){
            if(Math.abs(before[i]-after[i])<4&&Math.abs(before[i+1]-after[i+1])<4)continue;
            const z=-side*((i/4%w+.5)/scale-1),y=(Math.floor(i/4/w)+.5)/scale-.04;
            if(Math.hypot(z-front,y-radius+frontLift)<radius+.01)frontPixels++;
            else if(Math.hypot(z+rear,y-radius+rearLift)<radius+.01)rearPixels++;
            else other++;
          }
          results.push({side,depth:!!mat,frontPixels,rearPixels,other});
        }
      }
      return results;
    });
    console.table(results);
    assert.deepEqual(errors,[]);
    for(const {frontPixels,rearPixels,other} of results){
      assert(frontPixels>50&&rearPixels>50);
      assert.equal(other,0);
    }
  }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
