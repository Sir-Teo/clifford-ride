// Exercise the rain pass alone with a real WebGL depth buffer.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');

async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage(),errors=[];
    page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Shader'))errors.push(m.text())});
    await page.route('**/rain.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await page.goto(new URL('rain.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const {results,png}=await page.evaluate(async save=>{
      const T=await import('./lib/three.module.min.js');
      const {rainField}=await import('./rain-field.js');
      const w=640,h=360;
      const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true});
      renderer.setSize(w,h);
      const gl=renderer.getContext(),camera=new T.PerspectiveCamera(62,w/h,.1,1000);
      const results=[];
      let png;
      for(const mobile of [false,true]){
        camera.position.set(0,1.65,0);
        const scene=new T.Scene(),rain=rainField(scene,mobile);
        scene.background=new T.Color('#2d3c43');
        const mesh=scene.children[0];
        const capture=(dt=0,level=1,night=0,ground=0)=>{
          rain.update(dt,camera,ground,level,night);
          renderer.render(scene,camera);
          const rgba=new Uint8Array(w*h*4);
          gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
          return rgba;
        };
        const off=capture(0,0);
        if(renderer.info.render.calls!==0)throw Error('Dry weather draw');
        const day=capture();
        if(renderer.info.render.calls!==1)throw Error('Multiple rain draws');
        if(!mobile&&save)png=renderer.domElement.toDataURL().split(',')[1];
        function measure(frame){
          let pixels=0,lower=0,light=0,x=0,y=0,peak=0;
          for(let i=0;i<frame.length;i+=4){
            const value=frame[i+1]-off[i+1];
            if(value<3)continue;
            peak=Math.max(peak,value);
            pixels++;
            light+=value;
            x+=(i/4%w)*value;
            y+=Math.floor(i/4/w)*value;
            if(i<w*h*2)lower++;
          }
          return {pixels,lower,light,x:x/light,y:y/light,peak};
        }
        if(capture().some((v,i)=>v!==day[i]))throw Error('Moved while paused');
        const after=measure(capture(0,1,1)),ground=measure(capture(0,1,0,camera.position.y));
        const wall=new T.Mesh(new T.PlaneGeometry(3,3),new T.MeshBasicMaterial({color:scene.background}));
        wall.position.set(0,camera.position.y,-.65);
        scene.add(wall);
        if(measure(capture()).pixels)throw Error('Rain appeared in front of a close wall');
        scene.remove(wall);
        const before=measure(day);
        results.push({mobile,pixels:before.pixels,day:before.light,night:after.light,peak:before.peak,
          clipped:ground.lower,above:ground.pixels});
        if(mobile)continue;
        // One deterministic drop five metres away. Translation should
        // move it by the projected world distance even with time paused.
        const g=mesh.geometry;
        g.instanceCount=1;
        const seed=g.attributes.drop;
        seed.setXYZW(0,0,camera.position.y/22,1-5/22,.9);
        seed.needsUpdate=true;
        const a=measure(capture());
        camera.position.x=.5;
        const b=measure(capture());
        const expected=.5*h/(10*Math.tan(camera.fov*Math.PI/360));
        if(Math.abs(a.x-b.x-expected)>1)throw Error('Incorrect world parallax');
        const c=measure(capture(.025));
        if(!(c.x>b.x&&c.y<b.y&&c.pixels>0))throw Error('Drop did not fall with the wind');
      }
      return {results,png};
    },!!process.argv[2]);
    if(png)fs.writeFileSync(process.argv[2],Buffer.from(png,'base64'));
    console.table(results);
    assert.deepEqual(errors,[]);
    for(const r of results){
      assert(r.pixels>150&&r.pixels<10000);
      assert(r.night>0&&r.night<r.day);
      assert.equal(r.clipped,0);
      assert(r.above>100);
    }
  }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
