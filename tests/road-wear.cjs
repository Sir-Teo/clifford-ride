// Render a 5.5 m street straight down. At 100 pixels/metre the centre
// joint and the three transverse joints resolve independently of the grain.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1500))});
    await page.route('**/wear.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await page.goto(new URL('wear.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const results=await page.evaluate(async()=>{
      const W=await import('./world.js'),T=await import('./lib/three.module.min.js');
      const {roadProfile,walkU}=await import('./road-wear.js');
      const {wetRoads}=await import('./wet-road.js');
      const renderer=new T.WebGLRenderer(),scene=new T.Scene();
      const camera=new T.OrthographicCamera(-2.75,2.75,6,-6,.1,50);
      camera.position.set(0,10,0);camera.up.set(0,0,-1);camera.lookAt(0,0,0);
      const width=550,height=1200,target=new T.WebGLRenderTarget(width,height);
      target.texture.colorSpace=T.SRGBColorSpace;
      await W.loadTextures(true,true);W.makeMaterials({compact:true});
      const r={w:5.5,len:24},p=[[-2.75,0,-6],[-2.75,0,6],[2.75,0,6],[2.75,0,-6]];
      for(const name of ['lane','road','paint']){
        W.buf(name,0,0).quad(...p,[0,1,0],p.map(([x,,z])=>[x,z+12]),[1,1,1],roadProfile(r,12));
      }
      const footway=p.map(([x,y,z])=>[Math.sign(x),y,z]);
      W.buf('pave',0,0).quad(...footway,[0,1,0],footway.map(([x,,z])=>[walkU(20)+x,z+12]),[1,1,1]);
      W.drawDrain(W.buf('kerb',0,0),(u,v)=>[u,0,v-.315]);
      W.flush(scene);
      const strips=scene.children.slice();
      const wet={value:0};
      wetRoads(W.mats,wet,{value:0});
      scene.add(new T.AmbientLight(0xffffff,Math.PI));
      renderer.setRenderTarget(target);
      function capture(name,water=0){
        wet.value=water;
        for(const mesh of strips)mesh.visible=mesh.material===W.mats[name];
        renderer.render(scene,camera);
        if(renderer.info.render.calls!==1)throw Error('Extra draw calls');
        const pixels=new Uint8Array(width*height*4);
        renderer.readRenderTargetPixels(target,0,0,width,height,pixels);
        return pixels;
      }
      const output=[];
      for(const name of ['lane','road','paint']){
        const a=capture(name),rain=capture(name,1),b=capture(name);
        let joint=0,beside=0,cross=0,off=0,changes=0,lo=255,hi=0;
        for(let y=0;y<height;y++)for(let x=0;x<width;x++){
          const i=(y*width+x)*4,v=a[i];
          if(v!==b[i]||a[i+3]!==255)throw Error('Dry surface did not reset');
          if(a[i+3]!==rain[i+3])changes++;
          if(x===274||x===275)joint+=v;
          if(x===262||x===287)beside+=v;
          if(y%300===0&&y>0)cross+=v;
          if(y%300===12&&y>300)off+=v;
          lo=Math.min(lo,v);hi=Math.max(hi,v);
        }
        output.push({name,centre:joint/beside,transverse:cross/off,changes,lo,hi});
      }
      const drain=capture('kerb');
      const row=y=>Array.from({length:68},(_,x)=>drain[(width*y+x+241)*4]);
      const slots=row(590),spine=row(600);
      const openings=slots.filter((value,i)=>value<55&&slots[i-1]>=55).length;
      output.push({name:'kerb',openings,lo:Math.min(...slots),hi:Math.max(...slots),spine:Math.min(...spine)});
      const walk=capture('pave');
      let edge=0,inside=0;
      for(let y=0;y<height;y++){
        for(let dx=4;dx<12;dx++){
          const a=4*(y*width+175+dx),b=4*(y*width+374-dx);
          edge+=walk[a]+walk[b];
          inside+=walk[a+120]+walk[b-120];
        }
      }
      output.push({name:'pave',edging:edge/inside});
      return output;
    });
    console.table(results);
    assert.deepEqual(errors,[]);
    const [lane,road,paint,drain,walk]=results;
    assert.ok(walk.edging>.6&&walk.edging<.95);
    assert.ok(drain.openings>=11&&drain.openings<=13);
    assert.ok(drain.lo+22<drain.spine);
    assert.ok(lane.centre<.8&&lane.transverse<.8);
    assert.ok(road.centre>.92&&road.transverse>.92);
    assert.ok(road.changes>500000&&lane.changes>500000);
    assert.ok(paint.hi-paint.lo>15&&paint.lo>90);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
