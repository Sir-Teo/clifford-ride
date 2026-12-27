// Render a known target through the actual Clifford Lake material. Moving
// the target should move its reflection without introducing another pass.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');

async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const page=await browser.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,800))});
    await page.route('**/lake-test.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await page.goto(new URL('lake-test.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const results=await page.evaluate(async()=>{
      const T=await import('./lib/three.module.min.js');
      const {makePost}=await import('./post.js');
      const {lakeReflection}=await import('./lake-reflection.js');
      const r=new T.WebGLRenderer({preserveDrawingBuffer:true}),gl=r.getContext();
      const scene=new T.Scene(),cam=new T.PerspectiveCamera(53,1,.12,9000);
      const level=18.31;
      const plain=new T.MeshStandardMaterial({color:0x171717});
      const lake=lakeReflection(plain,[],()=>level,level);
      const water=new T.Mesh(new T.PlaneGeometry(80,80).rotateX(-Math.PI/2),lake);
      water.position.y=level;
      const light=new T.Mesh(new T.BoxGeometry(2.3,2.3,.1),new T.MeshBasicMaterial({color:0xfc1008}));
      scene.add(water,light,new T.HemisphereLight(0xffffff,0x101010,.25));
      const data=[];
      for(const [compact,hdr] of [[false,true],[true,true],[true,false]]){
        const post=makePost(r,cam,false,{compact,hdr,samples:0});
        for(const [size,roll] of [[253,.047],[384,-.066]]){
          cam.position.set(0,level+1.9,0);
          cam.lookAt(0,level+1,-15);
          cam.rotateZ(roll);
          cam.zoom=size>300?1.36:1;
          cam.updateProjectionMatrix();
          r.setSize(size,size);
          post.size();
          function sample(side,material,wet=false){
            light.position.set(2*side,level+2,-15);
            water.material=material;
            post.out.showers.value=wet;
            post.render(scene,new T.Vector3(0,1,0));
            const red=y=>{
              const p=new T.Vector3(2,level+y,-15).project(cam);
              const pixels=new Uint8Array(4*7*7);
              gl.readPixels(Math.floor((1+p.x)*size/2)-3,Math.floor((1+p.y)*size/2)-3,
                7,7,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
              let sum=0;
              for(let i=0;i<pixels.length;i+=4)sum+=pixels[i]-pixels[i+1];
              return Math.round(sum/49);
            };
            return [red(-2),red(2),r.info.render.calls];
          }
          data.push({compact,hdr,size,mirror:sample(1,lake),moved:sample(-1,lake),
            rain:sample(1,lake,true),pool:sample(1,plain),err:gl.getError()});
        }
      }
      return data;
    });
    assert.deepEqual(errors,[]);
    for(const {compact,hdr,size,mirror,moved,rain,pool,err} of results){
      assert.equal(err,0);
      if(hdr){
        assert.ok(mirror[0]>moved[0]+32&&mirror[0]>pool[0]+32,JSON.stringify({mirror,moved,pool}));
        assert.ok(Math.abs(rain[0]-mirror[0])<4);
      }else assert.ok(Math.abs(mirror[0]-moved[0])<4);
      assert.ok(Math.abs(mirror[1]-pool[1])<4&&mirror[1]>120);
      assert.equal(mirror[2],pool[2]);
      console.log(compact?'compact':'full',hdr?'HDR':'LDR',size,mirror[0],moved[0],pool[0]);
    }
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
