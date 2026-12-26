// Exercise the two instancing paths against the real scooter in isolation.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage();
    const errors=[];
    page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Shader'))errors.push(m.text())});
    await page.route('**/trim.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await page.goto(new URL('trim.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const stats=await page.evaluate(async()=>{
      const T=await import('./lib/three.module.min.js');
      const {loadCars}=await import('./assets.js');
      const {scooterTrim}=await import('./scooter-trim.js');
      const {scoot,scootM}=await loadCars();
      if(!scootM.map)throw Error('Scan missing');
      const {g,m}=scooterTrim();
      const renderer=new T.WebGLRenderer(),scene=new T.Scene();
      const cam=new T.OrthographicCamera(-.4,.4,1.35,.35,.1,5);
      const gl=renderer.getContext();
      renderer.setSize(800,1000);
      const scan=new T.Mesh(scoot[0],scootM);
      scene.add(scan,new T.AmbientLight(0xffffff,2.5));
      const moving=new T.InstancedMesh(g.clone(),m,2),parked=new T.InstancedMesh(g,m,2);
      const ids=new T.InstancedBufferAttribute(new Float32Array(2),1);
      moving.geometry.setAttribute('scooterID',ids);
      parked.setColorAt(0,new T.Color('red'));
      parked.setColorAt(1,new T.Color('blue'));
      for(const mesh of [moving,parked])mesh.frustumCulled=false;
      const sample=(mesh,slot,x,withScan=true,id=0)=>{
        ids.setX(slot,id);
        ids.needsUpdate=true;
        scan.visible=withScan;
        scan.position.x=x;
        cam.position.set(x,0,-2);cam.lookAt(x,0,0);
        mesh.setMatrixAt(slot,new T.Matrix4().makeTranslation(x,0,0));
        mesh.setMatrixAt(1-slot,new T.Matrix4().makeTranslation(x+3,0,0));
        mesh.instanceMatrix.needsUpdate=true;
        scene.add(mesh);
        renderer.render(scene,cam);
        if(renderer.info.render.calls!==1+Number(withScan))throw Error('Extra draw calls');
        scene.remove(mesh);
        const pixels=new Uint8Array(190*102*4);
        gl.readPixels(332,150,190,102,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        return pixels;
      };
      // In rear projection the scan originally had an empty horizontal
      // band at y=1.12–1.18. Look for breaks all the way into each mirror.
      const plate=sample(moving,0,0);
      const upper=new Uint8Array(800*155*4);
      gl.readPixels(0,740,800,155,gl.RGBA,gl.UNSIGNED_BYTE,upper);
      for(let y=0;y<155;y++)for(const start of [75,525]){
        let hit=false;
        for(let x=start;x<start+200;x++)if(upper[(y*800+x)*4]>0)hit=true;
        if(!hit)throw Error('Gap in mirror at row '+y+' on side '+start);
      }
      const count=(a,b)=>a.reduce((n,v,i)=>n+(Math.abs(v-b[i])>4),0);
      const colors=plate.filter((_,i)=>i%4===0);
      return {
        ink:colors.filter(x=>x<80).length,white:colors.filter(x=>x>180).length,
        intrusion:count(plate,sample(moving,0,0,false)),
        movement:count(plate,sample(moving,1,2)),
        distinct:count(plate,sample(moving,0,0,true,1)),
        reordered:count(sample(parked,0,1),sample(parked,1,1)),
        parkedVariation:count(plate,sample(parked,0,1)),
        triangles:g.attributes.position.count/3
      };
    });
    assert.deepEqual(errors,[]);
    assert(stats.ink>1000&&stats.white>5000,JSON.stringify(stats));
    assert.equal(stats.intrusion,0,'scan breaks through the face');
    assert.equal(stats.movement,0,'moving label changed on travel');
    assert.equal(stats.reordered,0,'parked label follows draw order or body paint');
    assert(stats.distinct>500&&stats.parkedVariation>500,'registration variation');
    console.log('Scooter trim passed',stats);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
