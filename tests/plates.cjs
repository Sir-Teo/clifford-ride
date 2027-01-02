// Check glyph metrics and rendered plate widths without the city boot.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage();
    await page.route('**/plates.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await page.goto(new URL('plates.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const result=await page.evaluate(async()=>{
      const {plateSheet}=await import('./fittings.js');
      const glyphs=Array.from({length:64},()=>[]);
      const proto=CanvasRenderingContext2D.prototype,draw=proto.fillText;
      proto.fillText=function(ch,x,y){
        const m=this.measureText(ch),matrix=this.getTransform();
        const left=matrix.transformPoint({x:x-m.actualBoundingBoxLeft,y:y-m.actualBoundingBoxAscent});
        const right=matrix.transformPoint({x:x+m.actualBoundingBoxRight,y:y+m.actualBoundingBoxDescent});
        const col=Math.floor(left.x/256),row=Math.floor(left.y/64);
        glyphs[4*row+col].push({ch,l:left.x-256*col,r:right.x-256*col,t:left.y-64*row,b:right.y-64*row});
        draw.call(this,ch,x,y);
      };
      let sheet;
      try{sheet=plateSheet()}finally{proto.fillText=draw}
      const c=sheet.image,ctx=c.getContext('2d');
      const tiles=glyphs.map((chars,i)=>{
        const pixel=y=>Array.from(ctx.getImageData((i%4)*256+8,Math.floor(i/4)*64+y,1,1).data);
        return {chars,top:pixel(15),bottom:pixel(49)};
      });
      return {tiles,size:[c.width,c.height],flipY:sheet.flipY,
              repeat:plateSheet().image.toDataURL()===c.toDataURL()};
    });
    assert.deepEqual(result.size,[1024,1024]);
    assert.equal(result.flipY,false);
    assert(result.repeat);
    const labels=new Set();
    for(const [i,{chars,top,bottom}] of result.tiles.entries()){
      const label=chars.map(c=>c.ch).join('');
      assert.match(label,i%4===3?/^粤A[DFPH][IO]\d{4}$/:/^粤A[A-Z0-9]{5}$/);
      assert.equal(label.match(/[IO]/g)?.length,1,'fictional marker');
      labels.add(label);
      if(i%4===3){
        assert(top[0]>bottom[0]&&bottom[1]>bottom[2],'pale to green');
      }else assert(top[2]>top[0]&&bottom[2]>bottom[0],'blue');
      let previous=6;
      for(const {l,r,t,b} of chars){
        assert(l>previous&&r<250&&t>10&&b<54,'ink inside frame and clear of neighbours');
        previous=r;
      }
    }
    assert.equal(labels.size,64);
    // Keep the actual vertex shader. Mark the plate pixels in white and
    // sample an orthographic render at 500 pixels per metre.
    const widths=await page.evaluate(async()=>{
      const T=await import('./lib/three.module.min.js');
      const {loadCars}=await import('./assets.js');
      const {electric}=await import('./car-mix.js');
      const {cars,moving}=await loadCars();
      const prepare=moving.onBeforeCompile;
      moving.onBeforeCompile=(s,r)=>{
        prepare.call(moving,s,r);
        s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>',
          'gl_FragColor=vec4(vec3(float(vK==4.)),1.);');
      };
      const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true});
      renderer.setSize(300,500);
      const scene=new T.Scene(),camera=new T.OrthographicCamera(-.3,.3,1,0,.1,10);
      const gl=renderer.getContext(),pixels=new Uint8Array(300*500*4),results=[];
      for(const [k,[geometry]] of cars.entries()){
        const mesh=new T.InstancedMesh(geometry,moving,1);
        const plate=new T.InstancedBufferAttribute(new Float32Array(1),1);
        geometry.setAttribute('plate',plate);
        geometry.setAttribute('brake',new T.InstancedBufferAttribute(new Float32Array(1),1));
        scene.add(mesh);
        for(const rear of [false,true])for(const id of [1,3]){
          plate.setX(0,id);plate.needsUpdate=true;
          camera.position.z=rear?-4:4;
          camera.rotation.y=rear?Math.PI:0;
          renderer.render(scene,camera);
          gl.readPixels(0,0,300,500,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
          let left=300,right=-1;
          for(let i=0;i<pixels.length;i+=4)if(pixels[i]>127){
            const x=i/4%300;
            left=Math.min(left,x);
            right=Math.max(right,x);
          }
          results.push({width:right-left+1,green:!!electric[k]||id===3});
        }
        scene.remove(mesh);
      }
      return results;
    });
    assert.equal(widths.length,32);
    // An electric body always carries the longer green plate.
    widths.forEach(({width,green},i)=>assert.equal(width,green?240:220,'panel '+i));
    console.log('64 fictional plates and 32 measured front and rear plate widths passed');
  }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
