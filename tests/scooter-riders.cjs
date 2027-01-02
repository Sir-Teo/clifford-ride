// Isolated WebGL assembly check. Pass a PNG path for side, front and
// rear views. RIDE_HTML selects the modules and assets from an offline build.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');

async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage(),errors=[];
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    page.on('pageerror',e=>errors.push(e.message));
    const offline=process.env.RIDE_HTML;
    if(offline){
      await page.context().setOffline(true);
      const html=fs.readFileSync(offline,'utf8');
      const begin=html.indexOf('<script type="importmap">'),end=html.indexOf('<script type="module">',begin);
      assert(begin>0&&end>begin);
      await page.setContent('<!doctype html>'+html.slice(begin,end));
    }else{
      await page.route('**/rider-review.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
      await page.goto(new URL('rider-review.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    }
    const result=await page.evaluate(async base=>{
      const T=await import(base+'lib/three.module.min.js'),{loadCars}=await import(base+'assets.js'),{loadFolk}=await import(base+'folk.js');
      const {makeLife}=await import(base+'life.js');
      const scene=new T.Scene(),[scoot,people]=await Promise.all([loadCars(),loadFolk(scene,false)]);
      const road={c:5,len:100,w:10,s:true};
      const life=makeLife({S:scene,touch:true,W:{roads:[road],at:(r,d)=>[3,d-50,0,1]},
        advance:()=>true,blocked:()=>false,surf:()=>0,veh:[],scoot,dodge:(x,z)=>[x,z]});
      const rider=life.people[26];
      life.people.splice(0,life.people.length,rider);
      Object.assign(rider,{r:road,dir:1,v:0,sp:0,d:50,wall:0,out:0});
      const renderer=new T.WebGLRenderer({antialias:true});
      renderer.setSize(588,500);
      scene.background=new T.Color(0xe2e6ea);
      const sun=new T.DirectionalLight(0xfff6e8,2.4);
      sun.position.set(3,6,4);
      scene.add(sun,new T.HemisphereLight(0xe0f3ff,0xe8dfcc,2.1));
      const cam=new T.OrthographicCamera(-1.176,1.176,1.98,-.02,.1,12);
      cam.position.x=4;
      cam.lookAt(0,0,0);
      const draw=()=>{
        renderer.render(scene,cam);
        if(renderer.info.render.calls!==4)throw Error('Expected scooter, trim, helmet and rider');
        const mesh=scene.getObjectByName('Moving scooters');
        const {brake,wheelRoll}=mesh.geometry.attributes;
        if(brake.getX(0)!==1||wheelRoll.getX(0)!==1)throw Error('Stopped pose lost its lamps or wheel phase');
      };
      life.update(.01,0,4,true,0);
      draw(); // Built-in rider before avatar textures are available.
      life.dress(people);
      const canvas=document.createElement('canvas');
      canvas.width=1455;canvas.height=1000;
      const ctx=canvas.getContext('2d');
      for(const [j,who] of [people.who.find(w=>w.fit&&w.f),people.who.find(w=>w.fit&&!w.f)].entries()){
        rider.who=who;
        rider.paint.set(j?'#b3262b':'#7fb8a8');
        rider.shell.set(j?'#cee1e5':'#7fb8a8');
        life.update(.01,0,4,true,0);
        for(const [x,z,dx,width] of [[4,0,0,520],[1,4,520,410],[-3,-4,930,525]]){
          cam.position.set(x,0,z);cam.lookAt(0,0,0);draw();
          ctx.drawImage(renderer.domElement,(588-width)/2,0,width,500,dx,j*500,width,500);
        }
      }
      life.update(.01,0,35,true,0);
      draw();
      if(rider.who.lod[1].m.count!==1)throw Error('Distant rider missing');
      return {png:canvas.toDataURL(),adults:people.who.filter(w=>w.fit).length};
    },offline?'ride/':'./');
    assert.deepEqual(errors,[]);
    assert.equal(result.adults,13);
    if(process.argv[2])fs.writeFileSync(process.argv[2],Buffer.from(result.png.split(',')[1],'base64'));
    console.log('Rider assembly passed, 13 adult fits and 4 draws at both detail levels');
  }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
