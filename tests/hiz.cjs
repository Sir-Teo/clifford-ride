// The GPU answers for boxes around one wall, checked against plain geometry.
// Then a fast walk past the wall must never lose a visible pixel.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const page=await browser.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,600))});
    await page.route('**/hiz.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await page.goto(new URL('hiz.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const r=await page.evaluate(async()=>{
      const T=await import('./lib/three.module.min.js'),{makePost}=await import('./post.js');
      const {culling,occlusionCuller,registerMeshes,skip}=await import('./hiz.js'),{enableStaticSpans}=await import('./static-range.js');
      const R=new T.WebGLRenderer({preserveDrawingBuffer:true}),gl=R.getContext(),W=481,H=303;
      R.setSize(W,H);
      const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,W/H,.1,9000),up=new T.Vector3(0,1,0);
      let hue=0;
      const box=(name,w,h,d,x,y,z)=>{
        const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color().setHSL(hue+=.13,.9,.5)}));
        m.position.set(x,y,z);m.name=name;m.geometry.computeBoundingBox();scene.add(m);return m;
      };
      const ground=box('ground',200,.2,200,0,-.1,0),wall=box('wall',12,6,.4,0,3,-10);
      box('near behind',2,2,2,0,1,-16);box('behind',2,2,2,2,1,-26);box('far behind',2,2,2,-3,1,-60);
      box('past the edge',2,2,2,10.6,1,-20);box('beside',2,2,2,16,1,-20);box('front',2,2,2,1,1,-5);
      box('longer than the wall',60,2,2,0,1,-30);box('taller',2,20,2,0,10,-30);box('in the rear',40,3,2,0,1.5,20);
      const post=makePost(R,cam,false,{samples:0,temporal:false});post.size();
      enableStaticSpans(R);
      post.culler=occlusionCuller(R,cam);culling.enabled=true;registerMeshes(scene);
      const look=(x,z,a)=>{cam.position.set(x,1.6,z);cam.rotation.set(0,-a,0);cam.updateMatrixWorld()};
      const draw=()=>post.render(scene,up),wait=()=>new Promise(r=>setTimeout(r,25));
      const settle=async()=>{const n=post.culler.stats.answers;for(let i=0;i<240&&post.culler.stats.answers<n+6;i++){draw();gl.finish();await wait()}};
      const gone=()=>scene.children.filter(m=>skip(cam,m)).map(m=>m.name).sort();
      const pixels=()=>{const a=new Uint8Array(4*W*H);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,a);return a};
      const out={};
      look(0,0,0);await settle();out.still=gone();
      cam.position.x+=.1;post.culler.begin(true);out.step=gone();
      cam.position.x+=3;post.culler.begin(true);out.jump=gone();
      look(0,0,0);await settle();post.cut();out.cut=gone();
      await settle();draw();
      // The answers belong to one lens. A mirror or a shadow never uses them.
      const other=new T.PerspectiveCamera();
      out.mirror=scene.children.filter(m=>skip(other,m)).length;
      // Take the wall away. The boxes come back with the next answers.
      wall.visible=false;let frames=0;
      do{draw();gl.finish();await wait();frames++}while(gone().length&&frames<200);
      out.back=gone();wall.visible=true;
      // Walk past the wall, and turn, comparing every picture with a full draw.
      const moves=[];
      for(const [dx,turn] of [[.03,0],[.25,0],[.83,0],[0,.1],[.1,-.16]]){
        look(-8,0,turn?-.8*Math.sign(turn):0);await settle();
        let lost=0,hid=0;
        for(let i=0;i<22;i++){
          look(-8+dx*i,0,(turn?-.8*Math.sign(turn):0)+turn*i);
          draw();const a=pixels();hid+=gone().length;
          const keep=post.culler,was=culling.active;post.culler=null;culling.active=false;draw();const b=pixels();
          post.culler=keep;culling.active=was;
          for(let k=0;k<a.length;k++)if(Math.abs(a[k]-b[k])>2)lost++;
          if(i%3===0)await wait();
        }
        moves.push([dx,turn,lost,hid]);
      }
      out.moves=moves;out.error=gl.getError();out.bytes=post.culler.bytes;
      return out;
    });
    console.log(JSON.stringify(r,null,1));
    assert.deepEqual(errors,[]);
    const behind=['behind','far behind','near behind'];
    assert.deepEqual(r.still,behind);
    assert.deepEqual(r.step,behind,'a small step keeps the answer');
    assert.deepEqual(r.jump,[],'a jump drops it');
    assert.deepEqual(r.cut,[]);
    assert.equal(r.mirror,0);
    assert.deepEqual(r.back,[]);
    for(const [dx,turn,lost] of r.moves)assert.equal(lost,0,`lost pixels at ${dx} m and ${turn} rad a frame`);
    assert.ok(r.moves[0][3]>0,'something was hidden on the slow walk');
    assert.equal(r.error,0);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
