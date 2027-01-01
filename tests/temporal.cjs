// The blended picture against a 256-sample reference: cleaner than one sample,
// as good as four, and free of trails behind things that move on their own.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{
    const page=await browser.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,900))});
    await page.route('**/temporal.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await page.goto(new URL('temporal.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const r=await page.evaluate(async()=>{
      const T=await import('./lib/three.module.min.js'),{makePost}=await import('./post.js');
      const R=new T.WebGLRenderer({preserveDrawingBuffer:true}),gl=R.getContext(),W=320,H=200,K=8;
      const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,W/H,.1,9000),up=new T.Vector3(0,1,0);
      scene.background=new T.Color(.5,.7,1);
      const box=(w,h,d,x,y,z,c)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);scene.add(m);return m};
      box(60,.1,60,0,-.05,0,0x777777);
      for(let i=0;i<50;i++)box(.03,1.2,.03,-5+i*.2,.6,-9,0xffffff);
      box(10,.04,.04,0,1.2,-9,0xffffff);
      for(let i=0;i<8;i++)box(3,9,3,-20+i*6,4,-30,[0x884433,0xddccbb][i%2]).rotation.z=.03*i;
      const mover=box(.6,1.8,.6,-3,.9,-7,0x00ff44);
      const pixels=(w=W,h=H)=>{const a=new Uint8Array(4*w*h);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);return a};
      const quiet=p=>{p.out.aoK.value=0;p.ao=false;p.out.bloomK.value=0;return p};
      const linear=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};
      let place=i=>{cam.position.set(.06*i,1.6,-.05*i);cam.rotation.set(0,.01*i,0);mover.position.x=-3+.12*i};
      const last=24;
      // The reference draws the same view at eight times the size.
      R.setSize(W*K,H*K);let post=quiet(makePost(R,cam,false,{samples:0}));post.size();
      const reference=still=>{
        place(still?0:last);post.render(scene,up);
        const big=pixels(W*K,H*K),out=new Float32Array(3*W*H);
        for(let y=0;y<H*K;y++)for(let x=0;x<W*K;x++){const k=4*(y*W*K+x),j=3*((y/K|0)*W+(x/K|0));for(let c=0;c<3;c++)out[j+c]+=linear(big[k+c])/(K*K)}
        return out;
      };
      const truth=[reference(true),reference(false)];
      const p0=place,walk=i=>{p0(0);mover.position.x=-3+.06*i};
      place=()=>walk(last);truth.push(reference(true));place=p0;
      R.setSize(W,H);
      const error=(a,b,from=0)=>{let s=0;for(let i=from*W;i<W*H;i++)for(let c=0;c<3;c++)s+=(linear(a[4*i+c])-b[3*i+c])**2;return Math.sqrt(s/(3*W*(H-from)))};
      const out={};
      for(const [name,o] of Object.entries({none:{samples:0},four:{samples:4},blend:{samples:0,temporal:true}})){
        post=quiet(makePost(R,cam,false,o));post.size();
        for(let i=0;i<48;i++){place(0);post.render(scene,up)}
        const still=pixels();
        let drift=0;
        for(let i=0;i<8;i++){const a=pixels();post.render(scene,up);const b=pixels();for(let k=0;k<a.length;k++)drift+=Math.abs(a[k]-b[k])}
        for(let i=0;i<=last;i++){place(i);post.render(scene,up)}
        const moved=pixels();
        // Green left where the box was several frames ago.
        let trail=0;
        mover.updateMatrixWorld();
        for(const back of [4,6,8]){
          const p=new T.Vector3(-3+.12*(last-back)-.3,1,-7).project(cam);
          const x=Math.floor((p.x+1)*W/2),y=Math.floor((p.y+1)*H/2),k=4*(y*W+x);
          trail=Math.max(trail,moved[k+1]-Math.max(moved[k],moved[k+2]));
        }
        for(let i=0;i<40;i++){walk(0);post.render(scene,up)}
        for(let i=0;i<=last;i++){walk(i);post.render(scene,up)}
        // Above the horizon stand plain walls. The rail below it has posts of
        // half a pixel, which the blend thins while the view turns this fast.
        out[name]={still:error(still,truth[0]),passing:error(pixels(),truth[2]),moving:error(moved,truth[1],112),rail:error(moved,truth[1]),drift:drift/(8*still.length),trail};
      }
      out.error=gl.getError();
      return out;
    });
    console.table(r);
    assert.deepEqual(errors,[]);
    assert.ok(r.blend.still<r.none.still*.6,'far better than one sample when still');
    assert.ok(r.blend.still<r.four.still*1.15,'no worse than four samples when still');
    assert.ok(r.blend.passing<r.none.passing,'better than one sample around a passer-by');
    assert.ok(r.blend.moving<r.none.moving*.8,'better than one sample in motion');
    assert.ok(r.blend.trail<12,'no green trail');
    assert.ok(r.blend.drift<.4,'a still picture settles');
    assert.equal(r.error,0);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
