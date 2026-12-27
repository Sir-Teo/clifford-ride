// Render the game's vehicle materials independently of the city and compare
// the same instance before and during braking. Run against the static server.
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
    await page.route('**/lamps.html',route=>route.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await page.goto(new URL('lamps.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const results=await page.evaluate(async()=>{
      const T=await import('./lib/three.module.min.js');
      const {loadCars}=await import('./assets.js');
      const {busModel,carLow,tintPaint,carLight}=await import('./models.js');
      const {turnLenses}=await import('./indicators.js');
      const fleet=await loadCars();
      if(!fleet.cars[0][0].attributes.kind)throw Error('Missing textured vehicle pack');
      const models=fleet.cars.map(([g],i)=>({name:'car '+i,g,m:fleet.moving}));
      models.push({name:'city',...busModel(true)},{name:'estate',...busModel(false)},
        {name:'fallback',g:carLow().g,m:tintPaint(new T.MeshStandardMaterial({vertexColors:true}),true)});
      const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true});
      renderer.setSize(512,256);
      const scene=new T.Scene(),cam=new T.OrthographicCamera(-3.2,3.2,3.2,0,.1,40);
      scene.add(new T.AmbientLight(0xffffff,.5));
      const gl=renderer.getContext();
      const capture=()=>{
        renderer.render(scene,cam);
        const rgb=new Uint8Array(512*256*4);
        gl.readPixels(0,0,512,256,gl.RGBA,gl.UNSIGNED_BYTE,rgb);
        return rgb;
      };
      const results=[];
      for(const {g,m,name} of models){
        const brake=new T.InstancedBufferAttribute(new Float32Array(2),1);
        g.setAttribute('brake',brake);
        g.setAttribute('plate',new T.InstancedBufferAttribute(new Float32Array(2),1));
        const mesh=new T.InstancedMesh(g,m,2);
        for(let i=0;i<2;i++){
          mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(i?1.6:-1.6,0,0));
          if(g.attributes.kind||g.attributes.color)mesh.setColorAt(i,new T.Color('#9c2020'));
        }
        turnLenses(mesh);
        const turn=g.attributes.turn;
        scene.add(mesh);
        for(const night of [0,1])for(const rear of [true,false]){
          carLight.value=night;
          cam.position.z=rear?-15:15;
          cam.lookAt(0,0,0);
          brake.setX(0,0);brake.needsUpdate=true;
          const off=capture();
          brake.setX(0,1);brake.needsUpdate=true;
          const on=capture();
          let left=0,right=0,other=0,high=0;
          for(let i=0;i<on.length;i+=4){
            const x=i/4%512;
            if(on[i]-off[i]<8)continue;
            if(Math.abs(x-384)<22&&i/4>=512*190)high++;
            if(x<256)other++;
            else if(x<384)left++;
            else right++;
          }
          if(rear&&['city','estate'].includes(name)&&high<20)
            throw Error('Missing high stop strip on '+name);
          results.push({name,night,rear,left,right,other,high});
          // Project the same signed side in front and rear views. An
          // indicator must remain amber under braking and at night.
          for(const side of [-1,1]){
            turn.setX(0,side);turn.needsUpdate=true;
            const pulse=capture();
            let lit=0,leak=0;
            const centre=rear?384:128;
            for(let i=0;i<pulse.length;i+=4){
              const x=i/4%512;
              if(Math.abs(pulse[i+1]-on[i+1])<6&&Math.abs(pulse[i+2]-on[i+2])<6)continue;
              if((x-centre)*side*(rear?-1:1)<2||Math.abs(x-centre)>119)leak++;
              else if(pulse[i]>170&&pulse[i+1]>80&&pulse[i+1]<pulse[i]&&pulse[i+2]<pulse[i+1]*.7)lit++;
            }
            if(lit<5||leak)throw Error(JSON.stringify({name,night,rear,side,lit,leak}));
          }
          turn.setX(0,0);turn.needsUpdate=true;
        }
        scene.remove(mesh);
      }
      return results;
    });
    console.table(results);
    assert.deepEqual(errors,[]);
    for(const {left,right,other,rear,name} of results){
      assert.equal(other,0,name+' adjacent instance');
      if(rear)assert(left>5&&right>5&&left+right<2000,name+' rear lamps');
      else assert.equal(left+right,0,name+' headlights');
    }
  }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
