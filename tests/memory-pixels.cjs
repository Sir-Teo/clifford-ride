// Fixed cameras for memory work: the picture must survive a smaller format.
//   RIDE_URL=http://127.0.0.1:8791/ node tests/memory-pixels.cjs compact out/
// Compare two such directories with the same script:
//   node tests/memory-pixels.cjs diff before/ after/
// Random numbers, clock and animation are fixed, so an unchanged build
// returns the same pixels apart from assets which finish loading later.
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist'];
// x, z, eye height, then the point looked at and its height, and the lens.
const cameras={gate:[262,-154,2,300,-154,5,50],square:[304.5,-300,2.3,304.5,-340,4,63],
  road:[240,-420,1.9,240,-300,2,60],plaza:[303,-140,1.7,307,-175,6,50],
  lake:[-60,250,2.2,40,190,3,60],aerial:[300,120,260,300,-200,0,50],near:[262,-146,1.5,262,-141,.3,45]};

async function capture(mode,out){
  fs.mkdirSync(out,{recursive:true});
  const url=new URL(process.env.RIDE_URL||'http://127.0.0.1:8791/');
  url.searchParams.set('quality',mode);url.hash='no2';
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args});
  const page=await browser.newPage(mode==='compact'?{viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true}:{viewport:{width:640,height:360}});
  page.setDefaultTimeout(600000);
  page.on('pageerror',e=>console.error('page:',e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))console.error('page:',m.text().slice(0,600))});
  await page.route('https://fonts.googleapis.com/**',r=>r.abort());
  await page.addInitScript(()=>{
    const raf=requestAnimationFrame;window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
    let s=7;Math.random=()=>(s=Math.imul(s,48271)%0x7fffffff,(s>>>0)/4294967296);
    window.reseed=()=>{s=7};
  });
  if(process.env.NOART)await page.addInitScript(()=>{window.noArt=true});
  await page.goto(url.href);
  await page.waitForFunction(()=>!document.querySelector('#load')||document.querySelector('#load.failed'));
  await page.evaluate(async()=>{window.__W=await import('/world.js')});
  const only=process.env.ONLY?.split(',');
  async function save(name,body,arg){
    if(only&&!only.includes(name))return;
    const png=await page.evaluate(body,arg);
    fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(png,'base64'));
    console.log(name);
  }
  for(const time of (process.env.TIMES||'0,2').split(',').map(Number)){
    await save('no2-'+time,async time=>{
      reseed();ride.setTime(time);for(let i=0;i<6;i++)ride.tick(.05);
      ride.render();await new Promise(r=>setTimeout(r,1500));window.noArt||await ride.art?.settle(ride.cam);ride.render();
      return ride.R.domElement.toDataURL().split(',')[1];
    },time);
    for(const [name,view] of Object.entries(cameras))await save(name+'-'+time,async([[x,z,h,X,Z,H,f],time])=>{
      reseed();ride.setTime(time);
      const look=()=>{const c=ride.cam;c.position.set(x,__W.ground(x,z)+h,z);c.up.set(0,1,0);c.lookAt(X,__W.ground(X,Z)+H,Z);c.fov=f;c.updateProjectionMatrix();c.updateMatrixWorld(true)};
      ride.hop(x,z,Math.atan2(X-x,z-Z));ride.tick(.02);
      const lens=ride.cam.fov;
      look();ride.render();await new Promise(r=>setTimeout(r,700));look();window.noArt||await ride.art?.settle(ride.cam);look();ride.render();
      const png=ride.R.domElement.toDataURL().split(',')[1];
      ride.cam.fov=lens;ride.cam.updateProjectionMatrix();
      return png;
    },[view,time]);
  }
  await browser.close();
}

async function diff(a,b){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args});
  const page=await browser.newPage();
  const read=f=>'data:image/png;base64,'+fs.readFileSync(f).toString('base64');
  for(const f of fs.readdirSync(b).filter(f=>f.endsWith('.png')&&fs.existsSync(path.join(a,f)))){
    const r=await page.evaluate(async([a,b])=>{
      const px=async u=>{const i=new Image();i.src=u;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);return g.getImageData(0,0,c.width,c.height)};
      const p=await px(a),q=await px(b),n=p.width*p.height,o=new ImageData(p.width,p.height);
      let any=0,over2=0,over8=0,max=0,se=0;
      for(let i=0;i<n;i++){
        let d=0;for(let k=0;k<3;k++){const e=Math.abs(p.data[i*4+k]-q.data[i*4+k]);se+=e*e;if(e>d)d=e}
        if(d)any++;if(d>2)over2++;if(d>8)over8++;if(d>max)max=d;
        o.data[i*4]=o.data[i*4+1]=o.data[i*4+2]=Math.min(255,d*12);o.data[i*4+3]=255;
      }
      const c=document.createElement('canvas');c.width=p.width;c.height=p.height;c.getContext('2d').putImageData(o,0,0);
      const pc=v=>(100*v/n).toFixed(3)+'%';
      return [{changed:pc(any),over2:pc(over2),over8:pc(over8),max,psnr:se?(10*Math.log10(65025*3*n/se)).toFixed(1):'inf'},c.toDataURL().split(',')[1]];
    },[read(path.join(a,f)),read(path.join(b,f))]);
    console.log(f.padEnd(16),JSON.stringify(r[0]));
    if(process.env.MAP)fs.writeFileSync(path.join(b,f.replace('.png','.diff')),Buffer.from(r[1],'base64'));
  }
  await browser.close();
}
const [mode,a,b]=process.argv.slice(2);
(mode==='diff'?diff(a,b):capture(mode,a)).catch(e=>{console.error(e);process.exit(1)});
