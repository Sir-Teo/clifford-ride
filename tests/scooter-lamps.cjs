// Isolated render of two moving scooters and the untouched parked model.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');

async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    await page.route('**/scooter-lamps.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await page.goto(new URL('scooter-lamps.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const {results,png}=await page.evaluate(async()=>{
      const T=await import('./lib/three.module.min.js');
      const {loadCars}=await import('./assets.js');
      const {scooterModel}=await import('./life.js');
      const {carLight,tintPaint}=await import('./models.js');
      const {scooterLamps}=await import('./scooter-lamps.js');
      const {scoot,scootM}=await loadCars();
      if(!scoot[0].attributes.kind)throw Error('Packed scooter missing');
      const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true});
      const width=640,height=448,scale=320;
      renderer.setSize(width,height);
      const gl=renderer.getContext(),scene=new T.Scene();
      const cam=new T.OrthographicCamera(-1,1,1.4,0,.1,20);
      scene.background=new T.Color('#303638');
      // Fixed illumination keeps the differences confined to the lenses.
      scene.add(new T.AmbientLight(0xffffff,.55));
      const sheet=document.createElement('canvas'),results=[];
      sheet.width=6*scale;sheet.height=2*height;
      const ctx=sheet.getContext('2d');
      for(const [model,g,m] of [['packed',scoot[0],scootM],
        ['fallback',scooterModel(),tintPaint(new T.MeshStandardMaterial({vertexColors:true}))]]){
        const wrapper=new T.BufferGeometry(),privatePaint=m.clone();
        for(const [name,attr] of Object.entries(g.attributes))wrapper.setAttribute(name,attr);
        wrapper.setIndex(g.index);
        privatePaint.onBeforeCompile=m.onBeforeCompile;
        privatePaint.customProgramCacheKey=m.customProgramCacheKey;
        const moving=new T.InstancedMesh(wrapper,privatePaint,2),parked=new T.InstancedMesh(g,m,2);
        for(const mesh of [moving,parked])for(let i=0;i<2;i++){
          mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(i?.5:-.5,0,0));
          mesh.setColorAt(i,new T.Color(i?'#1d1f21':'#e9e9e6'));
        }
        const original=m.onBeforeCompile,setBrake=scooterLamps(moving);
        if(g.attributes.brake||m.onBeforeCompile!==original)throw Error('Modified parked assets');
        scene.add(moving,parked);
        const capture=(level,active,still=false,slot=-1)=>{
          moving.visible=!still;parked.visible=still;
          carLight.value=level;
          setBrake(0,active);setBrake(1,false);
          renderer.render(scene,cam);
          if(renderer.info.render.calls!==1)throw Error('Unexpected draw count');
          if(slot>=0)ctx.drawImage(renderer.domElement,cam.position.z<0?scale:0,0,scale,height,
            slot*scale,model==='packed'?0:height,scale,height);
          const pixels=new Uint8Array(width*height*4);
          gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
          return pixels;
        };
        for(const rear of [false,true]){
          cam.position.z=rear?-5:5;cam.lookAt(0,0,0);
          const off=capture(0,false,false,rear?3:0);
          const dusk=capture(.56,false,false,rear?-1:1);
          const night=capture(1.6,false,false,rear?4:2);
          const parkedDay=capture(0,false,true),parkedNight=capture(1.6,true,true);
          if(parkedDay.some((v,i)=>v!==parkedNight[i]||v!==off[i]))throw Error('Parked or daylight colour changed');
          const scan=model==='packed',cy=scan?(rear?.699:1.039):(rear?.6:.96);
          const cx=rear?.5+(scan?.024:0):-.5+(scan?.005:0);
          const index=4*(Math.floor((cx+1)*scale)+Math.floor(cy*scale)*width);
          const sample=p=>Array.from(p.slice(index,index+3));
          // Both instances use the same lens material regardless of body paint.
          const otherIndex=index+(rear?-1:1)*4*scale;
          for(const frame of [off,night]){
            const other=frame.subarray(otherIndex,otherIndex+3);
            if(sample(frame).some((v,i)=>Math.abs(v-other[i])>2))throw Error('Paint tinted a lens');
          }
          let running=0;
          for(let j=0;j<night.length;j+=4){
            if(night[j]-off[j]<8)continue;
            const x=(j/4%width+.5)/scale-1,y=(Math.floor(j/4/width)+.5)/scale;
            if(Math.abs(Math.abs(x)-.5)>.11||Math.abs(y-cy)>.06)throw Error('Running light outside lens');
            running++;
          }
          for(const [level,base] of [[0,off],[1.6,night]]){
            const brake=capture(level,true,false,rear&&level?5:-1),released=capture(level,false);
            let bright=0,other=0;
            for(let j=0;j<brake.length;j+=4){
              if(brake[j]-base[j]<8)continue;
              const x=(j/4%width+.5)/scale-1,y=(Math.floor(j/4/width)+.5)/scale;
              if(Math.abs(x-cx)>.095||Math.abs(y-cy)>.046)other++;
              bright++;
            }
            if(released.some((v,i)=>v!==base[i]))throw Error('Brake did not release');
            results.push({model,rear,level,running,bright,other,day:sample(off),dusk:sample(dusk),
              night:sample(night),stop:sample(brake)});
          }
        }
        scene.remove(moving,parked);
      }
      return {results,png:sheet.toDataURL()};
    });
    if(process.argv[2])fs.writeFileSync(process.argv[2],Buffer.from(png.split(',')[1],'base64'));
    console.log(JSON.stringify(results));
    assert.deepEqual(errors,[]);
    for(const {rear,running,bright,other,day,dusk,night,stop} of results){
      assert(running>800&&running<3200);
      assert.equal(other,0);
      assert(night[0]>dusk[0]&&dusk[0]>day[0]);
      if(rear){
        assert(bright>400&&bright<1600);
        // Test the red signal against the underlying photo and the other
        // channels. Neutral lens glass retains its original green and blue.
        assert(night[0]>95&&night[0]<170);
        assert(night[0]>2.5*Math.max(night[1],night[2]));
        assert(night[1]-day[1]<10&&night[2]-day[2]<10);
        assert(stop[0]-night[0]>80);
        assert(stop[0]>220&&stop[1]<90);
      }else{
        assert.equal(bright,0);
        assert(Math.min(...night)>215);
      }
    }
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
