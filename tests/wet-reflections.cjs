// Match a projected red sign to its geometric mirror position. Check
// opaque areas, a dry pass and a wet pass after resizing independently.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');

async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,800))});
    await page.route('**/reflections.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await page.goto(new URL('reflections.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const data=await page.evaluate(async()=>{
      const T=await import('./lib/three.module.min.js');
      const {makePost}=await import('./post.js');
      const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true}),gl=renderer.getContext();
      const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.1,1000);
      cam.position.set(0,1.6,0);
      cam.lookAt(0,1,-7);
      const mat=new T.MeshBasicMaterial({color:0x292929});
      mat.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
        '#include <opaque_fragment>\ngl_FragColor.a=0.;');
      const ground=new T.Mesh(new T.PlaneGeometry(40,40).rotateX(-Math.PI/2),mat);
      const sign=new T.Mesh(new T.BoxGeometry(1.6,1.6,.1),new T.MeshBasicMaterial({color:0xfd1808}));
      scene.add(ground,sign);
      const results=[];
      for(const low of [true,false]){
        const post=makePost(renderer,cam,low);
        post.ao=false;post.out.aoK.value=0;
        for(const size of [192,263]){
          renderer.setSize(size,size);post.size();
          function capture(x,on){
            sign.position.set(x,1.2,-7);
            post.out.showers.value=on;
            post.render(scene,new T.Vector3(0,1,0));
            const sample=y=>{
              const pt=new T.Vector3(1,y,-7).project(cam);
              const pixels=new Uint8Array(4*7*7);
              gl.readPixels(Math.floor((pt.x+1)*size/2)-3,Math.floor((pt.y+1)*size/2)-3,7,7,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
              let red=0;
              for(let i=0;i<pixels.length;i+=4)red+=pixels[i]-pixels[i+1];
              return Math.round(red/49);
            };
            return [sample(-1.2),sample(1.2),renderer.info.render.calls];
          }
          results.push({low,size,dry:capture(1,false),wet:capture(1,true),moved:capture(-1,true),again:capture(1,false)});
        }
      }
      return results;
    });
    console.table(data);
    assert.deepEqual(errors,[]);
    for(const {dry,wet,moved,again} of data){
      assert(wet[0]>dry[0]+35);
      assert(Math.abs(wet[1]-dry[1])<3);
      assert(Math.abs(moved[0]-dry[0])<3);
      assert(Math.abs(again[0]-dry[0])<3);
      assert.equal(wet[2],dry[2]+1);
    }
  }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
