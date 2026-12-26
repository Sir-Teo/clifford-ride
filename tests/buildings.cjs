// Render the actual building batches in isolation with the game materials.
// CHROMIUM_PATH=/usr/bin/chromium node tests/buildings.cjs [output-directory]
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    await page.route('**/buildings.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await page.goto(new URL('buildings.html',process.env.RIDE_URL||'http://127.0.0.1:8791/').href);
    const result=await page.evaluate(async()=>{
      const W=await import('./world.js'),T=await import('./lib/three.module.min.js');
      const {makeLandmarks}=await import('./landmarks.js');
      const {terraceDoorIndex}=await import('./terrace-doors.js');
      const {hasEntrance}=await import('./architecture.js');
      const [data]=await Promise.all([fetch('./data/world.json').then(r=>r.json()),W.loadTextures(true)]);
      W.setData(data);W.prepRoads();W.makeMaterials();
      const match=terraceDoorIndex(data.yards,W.rng);
      const aligned=new Set(),quad=W.Buf.prototype.quad;
      let upstairs=0;
      W.Buf.prototype.quad=function(a,b,c,d,n,uv,...rest){
        if(hasEntrance(this.m)){
          const t=W.tops.at(-1),floor=Math.round((a[1]-t.lo)/3.1);
          const start=Math.round(4*uv[0][1]),end=Math.round(4*uv[2][1]);
          for(let v=start;v<end;v++)if(floor+v-start>0&&v%4===0)upstairs++;
          if(floor===0&&start===0){
            const door=match(t.p);
            if(door){
              const [x,z]=t.p[door.edge];
              if(x===a[0]&&z===a[2]&&(4*uv[0][0]+door.bay)%4===1)aligned.add(door.yardIndex);
            }
          }
        }
        return quad.call(this,a,b,c,d,n,uv,...rest);
      };
      try{W.makeBuildings()}finally{W.Buf.prototype.quad=quad}
      const scene=new T.Scene();
      W.makeWater(scene);makeLandmarks(scene);W.flush(scene);
      const hospital=W.tops.find(t=>t.name==='二号楼');
      const count=W.tops.length,crowns=W.tops.filter(t=>t.crown).length;
      // Catch boxes mistakenly centred on their bottom height. Check both
      // roof tiers and the regular wall panels before Buf releases its arrays.
      let highest=-Infinity,triangles=0;
      for(const mesh of scene.children){
        if(!mesh.isMesh||!Object.values(W.mats).includes(mesh.material))continue;
        const g=mesh.geometry;
        triangles+=g.index.count/3;
        const p=g.attributes.position.array;
        for(let i=0;i<p.length;i+=3){
          if(p[i]>-294&&p[i]<-190&&p[i+2]>-729&&p[i+2]<-716)
            highest=Math.max(highest,p[i+1]);
        }
      }
      const renderer=new T.WebGLRenderer({antialias:true});
      renderer.setSize(800,500);
      const cam=new T.PerspectiveCamera(50,1.6,.2,260);
      const sun=new T.DirectionalLight(0xfff1dc,2.5);
      sun.position.set(1,1,-1);
      scene.add(sun,new T.HemisphereLight(0xe7f2ff,0xc6b89b,1.4));
      const frames={};
      for(const [name,eye,target,night] of [
        ['hospital',[-248,53,-878],[-242,61,-690],false],
        ['terraces',[256,34.6,217.5],[261,36.7,211],false],
        ['windows',[154,43,976],[155,62,899],true]
      ]){
        for(const [m,k] of W.night)m.emissiveIntensity=night?k:0;
        W.roomLight.value=night?.004:.2;
        scene.background=new T.Color(night?0x0b152d:0xc7e1fa);
        if(night)for(const o of scene.children)if(o.isLight)o.intensity*=.08;
        cam.position.set(...eye);cam.lookAt(...target);
        renderer.render(scene,cam);
        frames[name]=renderer.domElement.toDataURL().split(',')[1];
      }
      return {frames,count,crowns,triangles,aligned:aligned.size,upstairs,above:highest-hospital.top};
    });
    const {frames,...stats}=result;
    console.log(stats);
    if(process.argv[2]){
      fs.mkdirSync(process.argv[2],{recursive:true});
      for(const [name,png] of Object.entries(frames))
        fs.writeFileSync(path.join(process.argv[2],name+'.png'),Buffer.from(png,'base64'));
    }
    assert.deepEqual(errors,[]);
    assert.equal(stats.count,5785-4+2); // four metro replacements and two hospital parts
    assert.equal(stats.crowns,5);
    assert.equal(stats.aligned,3254);
    assert.equal(stats.upstairs,0);
    assert.ok(stats.above>1 && stats.above<1.5);
    for(const png of Object.values(frames))assert.ok(png.length>20000);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
