// Bake the street and courtyard reflected in the cars and windows. Leave sky transparent
// so the ride can still reflect the live sky at dusk and in the rain.
// Serve the repo locally, then run with Node and Playwright installed.
// node tools/garden-reflections.cjs http://127.0.0.1:8791/
// Append --window to refresh just the courtyard at higher angular resolution.
// Append --office to capture 迎福路 from the convention centre.
// Append --junction to bake the convex mirror at 绿怡南路 instead.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {writeFileSync}=require('node:fs');
const {resolve}=require('node:path');

async function bake(){
  const office=process.argv.includes('--office');
  const junction=process.argv.includes('--junction'),windowOnly=process.argv.includes('--window');
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({viewport:{width:512,height:512}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Shader'))errors.push(m.text())});
    // Freeze the simulation before the first animation update.
    await page.addInitScript(()=>{
      let seed=34;
      Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
      const request=window.requestAnimationFrame;
      window.requestAnimationFrame=fn=>fn.name==='frame'?0:request(fn);
    });
    page.setDefaultTimeout(900000);
    await page.goto(new URL(office?'#convention':junction?'#hujing26':'#garden',require('./ride-url.cjs')(process.argv.slice(2))).href);
    await page.waitForFunction(()=>window.ride&&!document.getElementById('load')||document.querySelector('#load.failed'));
    assert.deepEqual(errors,[]);
    console.log("Capturing static street");
    await page.evaluate(async()=>{
      const W=await import('./world.js');
      const T=await import('./lib/three.module.min.js');
      const {S,R,tick,life,bike}=ride;
      tick(.016);
      // No pedestrians or moving scooters in the stationary reflection.
      life.update(0,bike.x,bike.z,false,0,bike);
      // Drawing the sky last saves fill rate. Its draw order can change
      // independently of the uniforms used to render clouds and sun.
      const sky=S.children.find(o=>o.isMesh&&o.material.uniforms?.stormCloud&&
        o.material.uniforms.sd&&o.material.side===T.BackSide);
      if(!sky)throw Error('No sky dome');
      sky.visible=false;
      // Traffic and bus wheels share their instance matrices. Do not
      // capture vehicles that can move away while these cars stand still.
      const traffic=new Set(S.children.filter(m=>m.isInstancedMesh&&m.geometry.hasAttribute('brake'))
        .map(m=>m.instanceMatrix));
      for(const m of S.children)if(traffic.has(m.instanceMatrix))m.visible=false;
      S.updateMatrixWorld(true);
      const cube=new T.WebGLCubeRenderTarget(192,{type:T.HalfFloatType});
      const capture=new T.CubeCamera(.14,170,cube);
      const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
        uniforms:{street:{value:cube.texture}},
        vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader:`varying vec2 st;
          uniform samplerCube street;
          void main(){
            vec2 a=(st-.5)*vec2(6.2831853,3.14159265);
            vec3 d=vec3(cos(a.x)*cos(a.y),sin(a.y),sin(a.x)*cos(a.y));
            vec4 s=textureCube(street,d);
            gl_FragColor=vec4(pow(clamp(s.rgb,0.,1.),vec3(1./2.2)),s.a);
          }`
      }));
      const cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
      const atlas=document.createElement('canvas');
      atlas.width=512;atlas.height=3*256;
      const ctx=atlas.getContext('2d');
      const rect=new T.WebGLRenderTarget(512,256);
      R.setClearColor(0,0);
      R.shadowMap.autoUpdate=false;
      window.sampleView=(name,i)=>{
        const car=name?S.getObjectByName(name):null,court=!name&&i!==-1;
        if(i===-2){
          // In front of the visor, clear of the palm island. Exclude the
          // doors to prevent a second reflection on subsequent captures.
          capture.position.set(663.64,32.9,-914.76);
          for(const child of S.children)if(child.material===W.mats.conventionGlass)child.visible=false;
          i=0;
        }else if(i===-1){
          // Capture from the centre of the housing, before anything
          // beyond the curb. Skip the mirror and its orange rim.
          capture.position.set(108.6,W.ground(108.6,96.5)+2.38,96.5);
          for(const camera of capture.children){
            camera.near=.53;
            camera.updateProjectionMatrix();
          }
          for(const child of S.children)if(child.material===W.mats.luyiMirror)child.visible=false;
          i=0;
        }else if(name){
          if(!car)throw Error('Missing vehicle '+name);
          car.getWorldPosition(capture.position);
          capture.position.y+=i===0?1.25:1.43;
          car.visible=false;
        }else{
          // Just outside the central slider, above the crossing rails.
          // Exclude any previous reflection.
          capture.position.set(209.95,28.12,-506.34);
          for(const child of S.children)if(child.material===W.mats.no2Canopy)child.visible=false;
        }
        // A single sliding panel spans only about eight degrees in the
        // entrance view. Capture its own panorama at 3x linear resolution.
        const width=court?1536:512,height=width/2;
        if(court){
          cube.setSize(576,576);
          rect.setSize(width,height);
          atlas.width=width;atlas.height=height;
        }
        R.shadowMap.needsUpdate=true;
        capture.update(R,S);
        if(car)car.visible=true;
        R.setRenderTarget(rect);
        R.render(quad,cam);
        const data=new Uint8Array(width*height*4);
        R.readRenderTargetPixels(rect,0,0,width,height,data);
        // A visible dome bakes the daytime sky into the glass at night.
        // An empty capture also encodes as a perfectly valid WebP.
        let clear=0,opaque=0;
        for(let j=3;j<data.length;j+=4){
          if(data[j]===0)clear++;
          if(data[j]===255)opaque++;
        }
        if(clear<256||opaque<5120||R.getContext().isContextLost())
          throw Error('Invalid street reflection '+[name,i,clear,opaque].join(' '));
        const img=ctx.createImageData(width,height);
        const row=4*width;
        for(let y=0;y<height;y++)img.data.set(data.subarray(y*row,(y+1)*row),(height-1-y)*row);
        ctx.putImageData(img,0,i*256);
        return capture.position.toArray();
      };
      window.atlas=atlas;
    });
    if(office){
      const glass=await page.evaluate(()=>{
        sampleView(null,-2);
        return atlas.toDataURL('image/webp',.95);
      });
      assert.ok(glass.startsWith('data:image/webp;base64,'));
      assert.deepEqual(errors,[]);
      writeFileSync(resolve(__dirname,'../tex/office-street.webp'),Buffer.from(glass.split(',')[1],'base64'));
      return;
    }
    if(junction){
      const mirror=await page.evaluate(()=>{
        atlas.height=256;
        sampleView(null,-1);
        return atlas.toDataURL('image/webp',.96);
      });
      assert.ok(mirror.startsWith('data:image/webp;base64,'));
      assert.deepEqual(errors,[]);
      writeFileSync(resolve(__dirname,'../tex/luyi-junction.webp'),Buffer.from(mirror.split(',')[1],'base64'));
      return;
    }
    if(!windowOnly)for(const [i,name] of ['Mercedes-Benz GLC 350','Stelato G9','Infiniti QX80'].entries()){
      const position=await page.evaluate(([name,i])=>sampleView(name,i),[name,i]);
      console.log(name,position);
    }
    const data=windowOnly?null:await page.evaluate(()=>atlas.toDataURL('image/webp',.94));
    const court=await page.evaluate(()=>{
      atlas.height=256;
      sampleView(null,0);
      return atlas.toDataURL('image/webp',.96);
    });
    assert.ok(court.startsWith('data:image/webp;base64,'));
    if(data)assert.ok(data.startsWith('data:image/webp;base64,'));
    assert.deepEqual(errors,[]);
    writeFileSync(resolve(__dirname,'../tex/garden-window.webp'),Buffer.from(court.split(',')[1],'base64'));
    if(data)writeFileSync(resolve(__dirname,'../tex/garden-street.webp'),Buffer.from(data.split(',')[1],'base64'));
  }finally{await browser.close()}
}
bake().catch(e=>{console.error(e);process.exitCode=1});
