// Two steep bays from the map. Draw them in isolation and check the tyre
// vertices against the road and bay surfaces independently of the pose solver.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:1500,height:1000}});
    const errors=[];
    page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Shader'))errors.push(m.text())});
    await page.route('**/parking.html',r=>r.fulfill({contentType:'text/html',body:`<!doctype html>
      <style>
        body{background:#13212a;color:#f3f6f7;font:20px Arial;margin:0;padding:24px}
        main{display:grid;grid-template-columns:720px 720px;gap:12px}
        header{font-weight:bold;font-size:25px;margin:0 0 3px}
        section{background:#233644}img{display:block}
        footer{padding:13px 18px;color:#d9e3eb}strong{float:right;color:#ffcc94}
        section:nth-child(even) strong{color:#9ae8c9}
        aside{margin:18px 0 0;font-size:18px;color:#bbcbd2}
      </style><main><header>Before</header><header>After</header></main>
      <aside>Tyre error measures the largest gap or penetration at any of the four wheels. Both bays are shown in isolation.</aside>`}));
    await page.goto(new URL('parking.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const results=await page.evaluate(async()=>{
      const T=await import('./lib/three.module.min.js');
      const W=await import('./world.js');
      const {loadCars}=await import('./assets.js');
      const {poseParkedCars,parkedModel}=await import('./parking-pose.js');
      const [data,{cars,still}]=await Promise.all([fetch('./data/world.json').then(r=>r.json()),loadCars(),W.loadTextures(true)]);
      W.setData(data);
      // Index in the filtered parked fleet, camera offset in car space.
      const fixtures=[
        {x:-845.6,z:347.4,index:928,label:'Lengthways',camera:[7.8,1.1,1.2],paint:'#2c4f7c'},
        {x:-890,z:145.2,index:817,label:'Across',camera:[1.15,1.45,7.6],paint:'#c9ccd0'}
      ];
      const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true});
      renderer.setSize(720,360);
      renderer.shadowMap.enabled=true;
      const camera=new T.PerspectiveCamera(22,2,.1,100);
      const sun=new T.DirectionalLight(0xfff0d8,3);
      sun.castShadow=true;
      sun.shadow.mapSize.setScalar(1024);
      sun.shadow.bias=-.00035;
      scene.add(sun,sun.target,new T.HemisphereLight(0xe5f4ff,0xb2a791,1.6));
      const sky=document.createElement('canvas');
      sky.width=512;sky.height=256;
      const photo=await new T.TextureLoader().loadAsync('./tex/sky_day.jpg');
      sky.getContext('2d').drawImage(photo.image,0,0,512,256);
      scene.environment=new T.CanvasTexture(sky);
      scene.environment.colorSpace=T.SRGBColorSpace;
      scene.environment.mapping=T.EquirectangularReflectionMapping;
      scene.background=new T.Color(0xdde7ec);
      scene.fog=new T.Fog(0xdde7ec,11,46);
      for(const name of ['road','lane','pave','kerb','paint']){
        W.mats[name]=new T.MeshStandardMaterial({vertexColors:true,
          map:name==='lane'?W.photoTex('worn',150,.35,.8):null});
      }
      W.prepRoads();
      const nearby=(x,z)=>fixtures.some(t=>Math.hypot(x-t.x,z-t.z)<40);
      const roads=W.roads.filter(r=>r.p.some(([x,z])=>nearby(x,z)));
      W.roads.splice(0,W.roads.length,...roads);
      const bays=data.bays.filter(([X,Z])=>nearby(X/10,Z/10));
      W.makeRoads(bays);
      W.flush(scene);
      const turf=W.terrainGeometry(W.terr,W.box);
      const uv=turf.attributes.uv,indices=turf.index.array,positions=turf.attributes.position;
      let count=0;
      for(let i=0;i<indices.length;i+=3){
        const a=indices[i];
        if(fixtures.some(({x,z})=>Math.abs(positions.getX(a)-x)<60&&Math.abs(positions.getZ(a)-z)<60)){
          indices.copyWithin(count,i,i+3);
          count+=3;
        }
      }
      turf.setDrawRange(0,count);
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*900,uv.getY(i)*750);
      const field=new T.Mesh(turf,new T.MeshStandardMaterial({map:W.photoTex('grass',115),color:0x97ac89}));
      field.receiveShadow=true;
      scene.add(field);
      const a=fixtures.map(({x,z})=>{
        const [,,k,s]=data.items.find(([X,Z,K])=>K===4&&X/10===x&&Z/10===z);
        return {x,z,k,s:s/100};
      });
      const before=new Float32Array(32);
      a.forEach(({x,z,s},i)=>new T.Matrix4().makeRotationY(s).setPosition(x,W.ground(x,z),z).toArray(before,16*i));
      const after=before.slice();
      // Preserve both original model choices in this two-car subset.
      const models=cars.slice();
      a.forEach((t,i)=>models[parkedModel(t,i)]=cars[parkedModel(t,fixtures[i].index)]);
      poseParkedCars({a,m:after},models,scene,W.mats,W.ground);
      // W.flush releases CPU buffers on upload, so sample every wheel
      // against the actual street triangles before the first render.
      const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
      const pavement=scene.children.filter(m=>m.isMesh&&m!==field&&m.material!==W.mats.paint);
      const measure=(matrix,geometry)=>{
        const {kind,position}=geometry.attributes,p=new T.Vector3();
        const errors=[Infinity,Infinity,Infinity,Infinity];
        for(let j=0;j<kind.count;j++)if(kind.getX(j)===3){
          p.fromBufferAttribute(position,j);
          if(p.y>.15)continue;
          const wheel=(p.x>0?1:0)+(p.z>0?2:0);
          p.applyMatrix4(matrix);
          ray.ray.origin.set(p.x,p.y+2,p.z);
          const surface=ray.intersectObjects(pavement,false)[0];
          errors[wheel]=Math.min(errors[wheel],p.y-surface.point.y);
        }
        // Four points of a street are rarely in one plane, and a rigid car
        // has to share that twist equally between its diagonals.
        const [a,b,c,d]=errors,twist=(a-b-c+d)/4;
        const fit=Math.max(...[a-twist,b+twist,c+twist,d-twist].map(Math.abs));
        return {deviation:Math.max(...errors.map(Math.abs)),twist:Math.abs(twist),fit};
      };
      const views=a.flatMap((t,i)=>[before,after].map(m=>{
        const geometry=cars[parkedModel(t,fixtures[i].index)][0];
        const matrix=new T.Matrix4().fromArray(m,16*i);
        return {matrix,...measure(matrix,geometry)};
      }));
      for(const [i,t] of a.entries()){
        const {x,z,s}=t,y=W.ground(x,z);
        const {index,label,camera:eye,paint}=fixtures[i];
        const car=new T.InstancedMesh(cars[parkedModel(t,index)][0],still,1);
        car.setColorAt(0,new T.Color(paint).multiplyScalar(.82));
        car.castShadow=car.receiveShadow=true;
        scene.add(car);
        const yaw=new T.Matrix4().fromArray(before,16*i);
        camera.position.fromArray(eye).applyMatrix4(yaw);
        camera.lookAt(x,y+(i?.84:.64),z);
        sun.position.set(3,6,4).applyMatrix4(yaw);
        sun.target.position.set(x,y,z);
        const slope=new T.Vector3(i?1:0,0,i?0:1).applyMatrix4(yaw);
        const grade=Math.abs(W.ground(slope.x,slope.z)-y)*100;
        for(const {matrix,deviation} of views.slice(i*2,i*2+2)){
          car.setMatrixAt(0,matrix);
          car.instanceMatrix.needsUpdate=true;
          renderer.render(scene,camera);
          const section=document.createElement('section'),img=new Image(),footer=document.createElement('footer');
          img.src=renderer.domElement.toDataURL();
          await img.decode();
          footer.innerHTML='<strong>Max tyre error  '+(deviation<.001?'&lt;1':Math.round(deviation*1000))+' mm</strong>'+label+' · '+grade.toFixed(1)+'% '+(i?'cross slope':'grade');
          section.append(img,footer);
          document.querySelector('main').append(section);
        }
        scene.remove(car);
      }
      return views.map(({deviation,twist,fit},i)=>({label:fixtures[i>>1].label,deviation,twist,fit}));
    });
    console.table(results);
    if(process.argv[2])await page.locator('body').screenshot({path:process.argv[2]});
    assert.deepEqual(errors,[]);
    // Tilting draws the wheels 20 mm together, where the local grade can
    // differ from the chord by a few per cent.
    for(const [i,r] of results.entries())assert(i%2?r.fit<.003&&r.twist<.012:r.deviation>.2,r.label);
  }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
