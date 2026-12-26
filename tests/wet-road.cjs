// Render only four strips, using the same photographed materials, packed
// buffers, lighting hooks and prefiltered environment path as the street.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');

async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{
      if(m.type()==='error'||m.text().includes('plain surface')){
        console.error(m.text().slice(0,1200));
        errors.push(m.text());
      }
    });
    await page.route('**/wet-road.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await page.goto(new URL('wet-road.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const {stats,preview}=await page.evaluate(async()=>{
      const T=await import('./lib/three.module.min.js'),W=await import('./world.js');
      const {streetLighting}=await import('./street-lighting.js');
      const {wetRoads}=await import('./wet-road.js');
      const width=512,height=256;
      const renderer=new T.WebGLRenderer();
      const scene=new T.Scene(),cam=new T.OrthographicCamera(-2,2,1,-1,.1,30);
      cam.position.set(0,3,5);cam.lookAt(0,0,0);
      const target=new T.WebGLRenderTarget(width,height);
      target.texture.colorSpace=T.SRGBColorSpace;
      await W.loadTextures(true);W.makeMaterials();
      const names=['road','lane','pave','kerb'];
      names.forEach((name,i)=>{
        const x=i-2,q=(a,z)=>[a,0,z];
        W.buf(name,x,0).quad(q(x,-3),q(x,3),q(x+1,3),q(x+1,-3),[0,1,0],
          [[0,0],[0,1.26],[.21,1.26],[.21,0]],[1,1,1]);
      });
      W.flush(scene);
      const street=streetLighting([{x:-2.5,z:0,s:0}],[-120,120,-20,20],()=>0,W.mats,[]);
      const wet={value:0},time={value:0},impact={value:1};
      const ambient=new T.AmbientLight(0xffffff,2.5);
      const sun=new T.DirectionalLight(0xffffff,.7);
      sun.position.set(.9,3,-5);scene.add(ambient,sun);
      const envScene=new T.Scene();
      envScene.background=new T.Color(.08,.09,.1);
      const sky=new T.Mesh(new T.PlaneGeometry(3,8),new T.MeshBasicMaterial({color:new T.Color(6,6,6)}));
      sky.position.set(.2,5,-10);
      envScene.add(sky);
      const env=new T.PMREMGenerator(renderer).fromScene(envScene,0,.1,30);
      scene.environment=env.texture;
      function capture(w,t){
        wet.value=w;time.value=t;
        renderer.setRenderTarget(target);renderer.render(scene,cam);
        if(renderer.info.render.calls!==4)throw Error('Expected four draw calls');
        const pixels=new Uint8Array(width*height*4);
        renderer.readRenderTargetPixels(target,0,0,width,height,pixels);
        return pixels;
      }
      const old=capture(0,0);
      wetRoads(W.mats,wet,time,impact);
      for(const name of names)W.mats[name].needsUpdate=true;
      const dry=capture(0,0),damp=capture(.5,0),rain=capture(1,0);
      const ripple=capture(1,.17),frozen=capture(1,.17),reset=capture(0,9);
      if(dry.some((v,i)=>v!==old[i]||v!==reset[i]))throw Error('Dry surface changed');
      if(ripple.some((v,i)=>v!==frozen[i]))throw Error('Frozen clock changed');
      impact.value=0;
      const still=capture(1,0),later=capture(1,4);
      if(still.some((v,i)=>v!==later[i]))throw Error('Lingering water animated after rain');
      if(!still.some((v,i)=>v!==rain[i]))throw Error('Reduced motion left frozen rings');
      impact.value=1;
      scene.environment=null;
      const noEnv=capture(1,0);
      sun.intensity=ambient.intensity=0;
      const dark=capture(1,0);
      street.setLevel(1);
      const lit=capture(1,0);
      const stats=names.map((name,k)=>{
        let min=255,max=0,changed=0,animated=0,reflected=0,illuminated=0;
        for(let y=0;y<height;y++)for(let x=k*width/4;x<(k+1)*width/4;x++){
          const i=(y*width+x)*4,a=i+3;
          if(dry[a]!==255||rain[a]>damp[a]||rain[a]!==ripple[a])throw Error('Invalid wetness mask');
          min=Math.min(min,rain[a]);max=Math.max(max,rain[a]);
          if(Math.abs(rain[i]-dry[i])>=5)changed++;
          if(Math.abs(rain[i]-ripple[i])>=2)animated++;
          if(rain[i]-noEnv[i]>5)reflected++;
          if(lit[i]-dark[i]>8)illuminated++;
        }
        return {name,min,max,changed,animated,reflected,illuminated};
      });
      const sheet=document.createElement('canvas');
      sheet.width=width;sheet.height=height*3;
      const ctx=sheet.getContext('2d');
      [dry,rain,rain].forEach((pixels,row)=>{
        const image=ctx.createImageData(width,height);
        for(let i=0;i<pixels.length;i+=4){
          for(let k=0;k<3;k++)image.data[i+k]=row===2?255-pixels[i+3]:pixels[i+k];
          image.data[i+3]=255;
        }
        ctx.putImageData(image,0,row*height);
      });
      return {stats,preview:sheet.toDataURL()};
    });
    console.table(stats);
    assert.deepEqual(errors,[]);
    if(process.argv[2])fs.writeFileSync(process.argv[2],Buffer.from(preview.split(',')[1],'base64'));
    for(const {max,min,changed,animated,reflected,illuminated} of stats){
      assert(max-min>40&&max<255);
      assert(changed>3000&&illuminated>3000&&reflected>300);
      assert(animated>5);
    }
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
