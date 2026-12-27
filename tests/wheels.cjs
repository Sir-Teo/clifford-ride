// Render the packed cars side-on. Advance the lower instance, keeping the
// upper one parked. Use a static server, without loading the neighbourhood.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Shader'))errors.push(m.text())});
    await page.route('**/wheels.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await page.goto(new URL('wheels.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const results=await page.evaluate(async()=>{
      const T=await import('./lib/three.module.min.js');
      const {loadCars}=await import('./assets.js');
      const {prepareRollingWheels}=await import('./wheels.js');
      const {turnLenses}=await import('./indicators.js');
      const fleet=await loadCars();
      const cars=fleet.cars.map(([body])=>{
        const g=new T.BufferGeometry();
        for(const name in body.attributes)g.setAttribute(name,body.attributes[name]);
        g.setIndex(body.index);
        for(const key of ['plate','brake'])g.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(2),1));
        const mesh=new T.InstancedMesh(g,fleet.moving,2);
        for(let i=0;i<2;i++){
          mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(0,i*2.25,0));
          mesh.setColorAt(i,new T.Color('#577d9b'));
        }
        turnLenses(mesh);
        return mesh;
      });
      const roll=prepareRollingWheels(cars);
      if(fleet.cars.some(([body])=>body.attributes.wheelHub))throw Error('Modified the parked cars');
      const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true});
      const W=720,H=540;
      renderer.setSize(W,H);
      const scene=new T.Scene(),cam=new T.OrthographicCamera(-3,3,4.5,0,.1,40);
      scene.add(new T.AmbientLight(0xffffff,1.3));
      const light=new T.DirectionalLight(0xffffff,2.2);
      light.position.set(-2,5,3);
      scene.add(light);
      const gl=renderer.getContext();
      const capture=()=>{
        renderer.render(scene,cam);
        if(renderer.info.render.calls!==1)throw Error('Expected one instanced draw');
        const rgb=new Uint8Array(W*H*4);
        gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,rgb);
        return rgb;
      };
      const results=[];
      for(const [index,mesh] of cars.entries()){
        scene.add(mesh);
        const {radius,front,rear}=mesh.userData.axles;
        for(const side of [-1,1]){
          cam.position.set(side*15,0,0);
          cam.lookAt(0,0,0);
          const before=capture();
          const distance=radius*.71;
          roll(mesh,0,distance);
          const after=capture();
          let frontPixels=0,rearPixels=0,other=0;
          for(let i=0;i<after.length;i+=4){
            if(Math.max(Math.abs(before[i]-after[i]),Math.abs(before[i+1]-after[i+1]),
                Math.abs(before[i+2]-after[i+2]))<3)continue;
            const z=-side*((i/4%W+.5)*6/W-3);
            const y=(Math.floor(i/4/W)+.5)*4.5/H;
            const hub=z>0?front:-rear;
            if(Math.hypot(y-radius,z-hub)>radius+.025)other++;
            else if(z>0)frontPixels++;
            else rearPixels++;
          }
          roll(mesh,0,0,side*.14);
          const steered=capture();
          let steering=0;
          for(let i=0;i<steered.length;i+=4){
            if(Math.max(...[0,1,2].map(c=>Math.abs(after[i+c]-steered[i+c])))<3)continue;
            const z=-side*((i/4%W+.5)*6/W-3);
            const y=(Math.floor(i/4/W)+.5)*4.5/H;
            if(Math.abs(z-front)>radius+.12||y>2*radius+.02)
              throw Error('Steering moved the body, rear or neighbouring instance on car '+index);
            steering++;
          }
          if(steering<50)throw Error('Front wheel did not steer on car '+index);
          results.push({index,side,frontPixels,rearPixels,other,steering});
          // Compile and submit the matching shadow pass for the same geometry.
          scene.overrideMaterial=mesh.customDepthMaterial;
          capture();
          scene.overrideMaterial=null;
          roll(mesh,0,-distance);
        }
        // The wheel transforms wrap the existing paint shader. Check that
        // its per-instance brake signal still reaches both rear lights.
        cam.position.set(0,0,-15);
        cam.lookAt(0,0,0);
        roll(mesh,0,.13);
        const off=capture(),brake=mesh.geometry.attributes.brake;
        brake.setX(0,1);
        brake.needsUpdate=true;
        const on=capture();
        let left=0,right=0;
        for(let i=0;i<on.length;i+=4){
          if(on[i]-off[i]<8)continue;
          if(i>=W*H*2)throw Error('Adjacent car brake lit on model '+index);
          if(i/4%W<W/2)left++;else right++;
        }
        if(left<5||right<5)throw Error('Missing rear brake signal on model '+index);
        scene.remove(mesh);
      }
      return results;
    });
    console.table(results);
    assert.deepEqual(errors,[]);
    assert.equal(results.length,16);
    for(const {index,side,frontPixels,rearPixels,other} of results){
      assert(frontPixels>50&&rearPixels>50,'Expected both wheels to turn on car '+index+' side '+side);
      assert.equal(other,0,'Motion outside wheels on car '+index+' side '+side);
    }
  }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
