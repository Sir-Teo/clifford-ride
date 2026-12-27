// Ground swatch with a road crossing the turf, a palm and an unplanted
// terrace. Alpha marks soil contact in the map and remains opaque on screen.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');

async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1800))});
    await page.route('**/turf.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await page.goto(new URL('turf.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const result=await page.evaluate(async()=>{
      const T=await import('./lib/three.module.min.js');
      const {rng}=await import('./world.js');
      const {marginMask,plantShade,turfMaterial}=await import('./turf.js');
      const size=512,box=[-16,16,-16,16],s=size/32;
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=size;
      const x=canvas.getContext('2d',{willReadFrequently:true});
      x.fillStyle='#5f7036';x.fillRect(0,0,size,size);
      x.fillStyle='#868686';x.fillRect(0,0,6*s,size);
      const alpha=(u,v)=>x.getImageData((u+16)*s,(v+16)*s,1,1).data[3];
      const scene=new T.Scene(),camera=new T.OrthographicCamera(-16,16,16,-16,.1,50);
      camera.position.set(0,12,0);camera.up.set(0,0,-1);camera.lookAt(0,0,0);
      const renderer=new T.WebGLRenderer(),target=new T.WebGLRenderTarget(size,size);
      renderer.setRenderTarget(target);
      target.texture.colorSpace=T.SRGBColorSpace;
      const map=new T.CanvasTexture(canvas);
      map.colorSpace=T.SRGBColorSpace;
      const material=new T.MeshStandardMaterial({map});
      const photo=new T.DataTexture(Uint8Array.of(128,128,128,255),1,1);
      photo.needsUpdate=true;
      turfMaterial(material,photo,rng(7524));
      scene.add(new T.AmbientLight(0xffffff,Math.PI),
        new T.Mesh(new T.PlaneGeometry(32,32).rotateX(-Math.PI/2),material));
      function capture(){
        renderer.render(scene,camera);
        const pixels=new Uint8Array(size*size*4);
        renderer.readRenderTargetPixels(target,0,0,size,size,pixels);
        return pixels;
      }
      const before=capture();
      marginMask(x,s,box,[[7,4.6,0,[[0,-16],[0,16]]]],[]);
      plantShade(canvas,box,[{x:10,z:0,k:1,s:1},{x:5,z:0,k:3,s:1},{x:10,z:10,k:0,s:1,y:6}]);
      map.needsUpdate=true;
      const after=capture();
      let grass=0,paving=0,root=0,road=0,translucent=0;
      for(let j=0;j<size;j++)for(let i=0;i<size;i++){
        const k=4*(j*size+i),gain=before[k+1]-after[k+1];
        if(after[k+3]!==255)translucent++;
        if(i>1&&i<s*5)paving+=Math.abs(before[k+1]-before[k-3]);
        if(i>s*7&&i<s*11)grass+=Math.abs(before[k+1]-before[k-3]);
        if(i>s*15&&i<s*17)road+=gain;
        if(Math.hypot(i-26*s,j-16*s)<s*.5)root+=gain;
      }
      return {calls:renderer.info.render.calls,translucent,grass,paving,road,root,
        centres:[alpha(0,0),alpha(10,0),alpha(5,0),alpha(10,10)]};
    });
    console.log(result);
    assert.deepEqual(errors,[]);
    assert.equal(result.calls,1);
    assert.equal(result.translucent,0);
    assert.ok(result.grass>5*result.paving&&result.grass>10000);
    assert.ok(result.road>100000&&result.root>900);
    const [road,tree,post,raised]=result.centres;
    assert.ok(tree<120&&road<120);
    assert.equal(post,255);assert.equal(raised,255);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
