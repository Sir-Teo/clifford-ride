// Exercise real WebGL draws on a small, deterministic scene. Uses the game's
// packed vertex format and releases CPU arrays after the first frame.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']
  });
  try {
    const page=await browser.newPage();
    const address=new URL('render-test.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href;
    await page.route(address,r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await page.goto(address);
    for(const compact of [false,true]){
      const results=await page.evaluate(async compact=>{
        const T=await import('./lib/three.module.min.js');
        const {Buf}=await import('./world.js'), {staticRange,enableStaticSpans}=await import('./static-range.js');
        const r=new T.WebGLRenderer(), scene=new T.Scene(), cam=new T.PerspectiveCamera(50,.75,.1,130);
        const target=new T.WebGLRenderTarget(150,200);
        enableStaticSpans(r);
        r.setRenderTarget(target);
        r.shadowMap.enabled=true;
        const sun=new T.DirectionalLight(0xffffff,3);
        sun.castShadow=true;
        sun.position.set(24,50,-14);
        sun.shadow.mapSize.set(256,256);
        Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,far:150});
        sun.shadow.camera.updateProjectionMatrix();
        scene.add(sun,sun.target,new T.AmbientLight(0xffffff,.5));
        const floor=new T.Mesh(new T.PlaneGeometry(300,300),new T.MeshLambertMaterial());
        floor.receiveShadow=true;
        floor.rotation.x=-Math.PI/2;
        scene.add(floor);
        const pack=new Buf(), box=new T.BoxGeometry(), {position,normal}=box.attributes;
        for(let i=0;i<3200;i++){
          const x=(i%40-19.5)*5, z=(Math.floor(i/40)-39.5)*5;
          const base=pack.nv, height=2+i*17%7;
          for(let j=0;j<position.count;j++)
            pack.v(x+position.getX(j)*3,(position.getY(j)+.5)*height,z+position.getZ(j)*3,
              normal.getX(j),normal.getY(j),normal.getZ(j),0,0,.7,.33,.12);
          pack.tri(...Array.from(box.index.array,n=>n+base));
        }
        const g=pack.geo(), material=new T.MeshLambertMaterial({vertexColors:true});
        const original=new T.Mesh(g.clone(),material), optimized=new T.Mesh(g,material);
        original.castShadow=optimized.castShadow=true;
        original.receiveShadow=optimized.receiveShadow=true;
        staticRange(optimized,'plain',{},compact);
        function draw(mesh){
          scene.add(mesh);
          r.render(scene,cam);
          scene.remove(mesh);
          const pixels=new Uint8Array(150*200*4);
          r.readRenderTargetPixels(target,0,0,150,200,pixels);
          return pixels;
        }
        const rows=[];
        for(const angle of [0,.35,Math.PI/2,2.25,3.14,5.4]){
          cam.position.set(0,11,0);
          cam.lookAt(Math.sin(angle)*18,3,Math.cos(angle)*18);
          const base=draw(original), current=draw(optimized);
          rows.push({angle,indices:g.drawRange.count,changed:base.reduce((n,b,i)=>n+(b!==current[i]),0),levels:new Set(base).size});
        }
        r.dispose();
        return rows;
      },compact);
      assert(results.some(row=>row.indices<3200*36),'No draw was trimmed');
      for(const row of results){
        assert(row.levels>4,'Empty frame');
        assert.equal(row.changed,0,'Different rendered pixels at yaw '+row.angle);
      }
      console.log('Matched all',results.length,'frames including shadow draws, compact='+compact);
    }
  } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
