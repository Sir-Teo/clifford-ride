// Render three bus liveries at 80 pixels per metre. Optional PNG review sheet.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');

async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    await page.route('**/buses.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await page.goto(new URL('buses.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const {sheet,checks}=await page.evaluate(async compact=>{
      const T=await import('./lib/three.module.min.js');
      const {prepareRollingWheels}=await import('./wheels.js');
      const {busModel,carLight}=await import('./models.js');
      const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:true});
      renderer.setSize(896,288);
      const scene=new T.Scene(),cam=new T.OrthographicCamera(-5.6,5.6,3.45,-.15,.1,40);
      const sky=new T.AmbientLight(0xffffff),sun=new T.DirectionalLight(0xffffee);
      sun.position.set(-3,5,6);
      scene.add(sky,sun);
      const c=document.createElement('canvas');
      c.width=1536;c.height=1728;
      const ctx=c.getContext('2d'),checks=[];
      for(const [row,city] of [true,false,false].entries()){
        const shuttle=row===2;
        const {g,m,w}=busModel(city,compact);
        g.setAttribute('shuttle',new T.InstancedBufferAttribute(Float32Array.of(+shuttle),1));
        g.setAttribute('brake',new T.InstancedBufferAttribute(new Float32Array(1),1));
        const body=new T.InstancedMesh(g,m,1),trim=new T.InstancedMesh(w,
          new T.MeshStandardMaterial({vertexColors:true,roughness:.56,metalness:.2}),1);
        const roll=prepareRollingWheels([trim]);
        scene.add(body,trim);
        for(const night of [false,true]){
          sky.intensity=night?.09:1.8;
          sun.intensity=night?0:1.6;
          carLight.value=night?1.6:0;
          scene.background=new T.Color(night?'#19232a':'#cbd6dd');
          const y=row*576+(night?288:0);
          for(const [x,z,dx,width] of [[night?15:-15,0,0,896],[0,15,896,320],[0,-15,1216,320]]){
            cam.position.set(x,0,z);cam.lookAt(0,0,0);
            renderer.render(scene,cam);
            ctx.drawImage(renderer.domElement,(896-width)/2,0,width,288,dx,y,width,288);
          }
          const rgb=(x,h)=>Array.from(ctx.getImageData(x,y+h,1,1).data.slice(0,3));
          const sample=(z,h)=>rgb(Math.round(448+(night?-80:80)*z),Math.round((3.45-h)*80));
          checks.push({city,night,shuttle,body:sample(-2.45,1.08),triangles:(g.attributes.position.count+w.attributes.position.count)/3,
            hubs:[sample(-3.1,.49),sample(3,.49)],tyres:[sample(-3.1,.88),sample(3,.88)],
            glass:sample(.42,1.99),doors:[sample(-.70,.75),sample(4.45,.75)],head:rgb(1126,188),tail:rgb(1306,191),
            panels:city?[sample(-1.78,1.24),sample(-.19,.87),sample(.83,1.14),sample(2.01,1.00),
              sample(1.75,.63),sample(-.70,.63)]:[]});
        }
        // Compare the side of the actual rolling trim at two angles. The
        // eight-bolt pattern repeats every 45 degrees, so advance by 22.5.
        sky.intensity=1.8;sun.intensity=1.6;carLight.value=0;
        cam.position.set(-15,0,0);cam.lookAt(0,0,0);
        const capture=()=>{
          renderer.render(scene,cam);
          const gl=renderer.getContext(),pixels=new Uint8Array(896*288*4);
          gl.readPixels(0,0,896,288,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
          return pixels;
        };
        const before=capture();
        roll(trim,0,.49*Math.PI/8);
        const after=capture();
        const changed=[0,0,0];
        for(let j=0;j<before.length;j+=4){
          if(Math.abs(before[j]-after[j])<6)continue;
          const x=j/4%896,y=Math.floor(j/4/896);
          const near=z=>Math.hypot(x-(448+z*80),y-51)<43;
          changed[near(-3.1)?0:near(3)?1:2]++;
        }
        roll(trim,0,0,-.09);
        const steered=capture();
        let steering=0;
        for(let j=0;j<after.length;j+=4){
          if(Math.abs(steered[j]-after[j])<6)continue;
          const x=j/4%896,y=Math.floor(j/4/896);
          if(Math.abs(x-(448+3*80))>51||y>94)throw Error('Bus steering disturbed the body or rear axle');
          steering++;
        }
        if(steering<50)throw Error('Bus front wheels failed to steer');
        Object.assign(checks.at(-1),{changed,steering,axles:trim.userData.axles,calls:renderer.info.render.calls});
        scene.remove(body,trim);
      }
      return {sheet:c.toDataURL(),checks};
    },process.env.BUS_COMPACT==='1');
    if(process.argv[2])fs.writeFileSync(process.argv[2],Buffer.from(sheet.split(',')[1],'base64'));
    console.log(JSON.stringify(checks));
    assert.deepEqual(errors,[]);
    for(const {city,night,shuttle,body,hubs,tyres,doors,head,tail,glass,panels,triangles,changed,axles,calls} of checks){
      if(shuttle&&!night)assert(body[2]>body[1]+28&&body[1]>body[0]+16,'cobalt boarding shuttle');
      assert(triangles<2700,'bus geometry budget');
      for(let axle=0;axle<2;axle++){
        assert(Math.min(...hubs[axle])>Math.max(...tyres[axle])+(night?8:55),'visible steel wheel');
        assert(Math.max(...tyres[axle])<(night?10:40),'visible black tyre');
      }
      // Day views face the boarding side, night views the opposite flank.
      for(const [i,[r,g,b]] of doors.entries()){
        if(night&&city&&i===0)assert(r>g&&g>b+8,'gold coach luggage panel opposite exit');
        else if(night)assert(city?r>g+12:shuttle?b>g+12:g>r+12,'uninterrupted offside livery');
        else assert(Math.max(r,g,b)<42,'dark kerbside door glass');
      }
      if(city){
        const [blue,gold,white,red,marker,paint]=panels;
        assert(blue[2]>blue[1]+7&&blue[1]>blue[0],'blue above the diagonal');
        assert(gold[0]>gold[1]&&gold[1]>gold[2]+8,'gold below the diagonal');
        assert(Math.min(...white)>(night?30:160),'white luggage bay');
        assert(red[0]>red[2]+12,'red front quarter');
        if(night)assert(marker[0]>paint[0]+65,'amber side marker brighter than adjacent gold paint');
      }
      if(night){
        assert.equal(calls,2);
        assert(Math.abs(axles.front-3)<1e-5 && Math.abs(axles.rear-3.1)<1e-5 && Math.abs(axles.radius-.49)<1e-5);
        assert(changed[0]>50&&changed[1]>50,'both hubs turn');
        assert.equal(changed[2],0,'body stays fixed');
        assert(Math.min(...head)>210,'lit headlight');
        assert(tail[0]>90&&tail[0]<195&&tail[1]<40,'red running lamp with room to brake');
        assert(Math.min(...glass)>30,'lit saloon');
      }
    }
  }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
